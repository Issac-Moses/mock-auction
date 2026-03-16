'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { AuctionRoom, AuctionPlayer, Team, Bid, AuctionState, Player } from '@/lib/types';
import { BID_INCREMENTS } from '@/lib/constants';
import toast from 'react-hot-toast';

export function useAuction(roomId: string) {
  const [room, setRoom] = useState<AuctionRoom | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<(AuctionPlayer & { player?: Player }) | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [auctionState, setAuctionState] = useState<AuctionState>({
    timeLeft: 0,
    isActive: false
  });
  const [loading, setLoading] = useState(true);
  const [userTeam, setUserTeam] = useState<Team | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const supabase = createClient();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const fetchInitialData = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data: roomData } = await supabase
        .from('auction_rooms')
        .select('*')
        .eq('id', roomId)
        .single();
      
      if (!roomData) return;
      setRoom(roomData);
      setIsAdmin(user?.id === roomData.admin_id);

      const { data: teamsData } = await supabase
        .from('teams')
        .select('*')
        .eq('room_id', roomId);
      
      setTeams(teamsData || []);
      
      const myTeam = teamsData?.find(t => t.user_id === user?.id);
      setUserTeam(myTeam || null);

      // Fetch current auction state
      const { data: stateData } = await supabase
        .from('auction_states')
        .select(`
          *,
          current_player:current_player_id (
            *,
            player:player_id (*)
          )
        `)
        .eq('room_id', roomId)
        .single();

      if (stateData) {
        setAuctionState({
          timeLeft: stateData.timer_end ? Math.max(0, Math.floor((new Date(stateData.timer_end).getTime() - Date.now()) / 1000)) : 0,
          isActive: stateData.is_timer_running
        });
        setCurrentPlayer(stateData.current_player);
        setAuctionState(prev => ({ ...prev, currentBid: stateData.current_bid, currentBidTeam: teamsData?.find(t => t.id === stateData.current_team_id) }));
      }

      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  }, [roomId, supabase]);

  useEffect(() => {
    fetchInitialData();

    // Subscribe to auction_states changes
    const stateSub = supabase
      .channel(`room-state-${roomId}`)
      .on('postgres_changes', { 
        event: 'UPDATE', 
        schema: 'public', 
        table: 'auction_states',
        filter: `room_id=eq.${roomId}`
      }, async (payload) => {
        const newState = payload.new;
        
        // If player changed, fetch full player data
        if (newState.current_player_id !== currentPlayer?.id) {
          const { data } = await supabase
            .from('auction_players')
            .select('*, player:player_id(*)')
            .eq('id', newState.current_player_id)
            .single();
          setCurrentPlayer(data);
        }

        setAuctionState(prev => ({
          ...prev,
          isActive: newState.is_timer_running,
          timeLeft: newState.timer_end ? Math.max(0, Math.floor((new Date(newState.timer_end).getTime() - Date.now()) / 1000)) : 0,
          currentBid: newState.current_bid,
          currentBidTeam: teams.find(t => t.id === newState.current_team_id)
        }));
      })
      .subscribe();

    // Subscribe to bids
    const bidsSub = supabase
      .channel(`room-bids-${roomId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'bids',
        filter: `room_id=eq.${roomId}`
      }, (payload) => {
        setBids(prev => [payload.new as Bid, ...prev].slice(0, 10));
      })
      .subscribe();

    // Subscribe to team updates (purse changes)
    const teamsSub = supabase
      .channel(`room-teams-${roomId}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'teams',
        filter: `room_id=eq.${roomId}`
      }, (payload) => {
        setTeams(prev => prev.map(t => t.id === payload.new.id ? { ...t, ...payload.new } : t));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(stateSub);
      supabase.removeChannel(bidsSub);
      supabase.removeChannel(teamsSub);
    };
  }, [roomId, fetchInitialData, supabase, currentPlayer?.id, teams]);

  // Timer logic
  useEffect(() => {
    if (auctionState.isActive && auctionState.timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setAuctionState(prev => ({
          ...prev,
          timeLeft: Math.max(0, prev.timeLeft - 1)
        }));
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [auctionState.isActive, auctionState.timeLeft]);

  const placeBid = async () => {
    if (!userTeam || !currentPlayer || !auctionState.isActive) return;

    const currentAmount = auctionState.currentBid || currentPlayer.player?.base_price || 0;
    const increment = BID_INCREMENTS(currentAmount);
    const newBidAmount = currentAmount + increment;

    if (userTeam.remaining_purse < newBidAmount) {
      toast.error('Insufficient purse!');
      return;
    }

    try {
      // 1. Insert bid
      const { error: bidError } = await supabase.from('bids').insert({
        room_id: roomId,
        auction_player_id: currentPlayer.id,
        team_id: userTeam.id,
        amount: newBidAmount
      });

      if (bidError) throw bidError;

      // 2. Update auction state
      const timerEnd = new Date(Date.now() + 10000).toISOString(); // Reset to 10s
      await supabase.from('auction_states').update({
        current_bid: newBidAmount,
        current_team_id: userTeam.id,
        timer_end: timerEnd,
        is_timer_running: true
      }).eq('room_id', roomId);

    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const startNextPlayer = async () => {
    if (!isAdmin) return;
    
    // Logic: Fetch next pending player from auction_players
    const { data: nextPlayer } = await supabase
      .from('auction_players')
      .select('*, player:player_id(*)')
      .eq('room_id', roomId)
      .eq('status', 'pending')
      .order('lot_number', { ascending: true })
      .limit(1)
      .single();

    if (!nextPlayer) {
      toast.error('No more players in auction!');
      return;
    }

    const timerEnd = new Date(Date.now() + 15000).toISOString(); // 15s for first bid

    await supabase.from('auction_states').update({
      current_player_id: nextPlayer.id,
      current_bid: nextPlayer.player.base_price,
      current_team_id: null,
      timer_end: timerEnd,
      is_timer_running: true
    }).eq('room_id', roomId);

    await supabase.from('auction_players').update({ status: 'up_for_bid' }).eq('id', nextPlayer.id);
  };

  const markAsSold = async () => {
    if (!isAdmin || !currentPlayer || !auctionState.currentBidTeam) {
      // If no bid, mark as unsold
      if (isAdmin && currentPlayer && !auctionState.currentBidTeam) {
        await supabase.from('auction_players').update({ status: 'unsold' }).eq('id', currentPlayer.id);
        await supabase.from('auction_states').update({ 
          current_player_id: null, 
          is_timer_running: false,
          current_bid: 0,
          current_team_id: null
        }).eq('room_id', roomId);
        toast('Player marked as UNSOLD', { icon: '⚪' });
      }
      return;
    };

    try {
      const winnerTeam = auctionState.currentBidTeam;
      const finalPrice = auctionState.currentBid || 0;

      // 1. Update auction_players status
      await supabase.from('auction_players').update({
        status: 'sold',
        sold_price: finalPrice,
        sold_team_id: winnerTeam.id
      }).eq('id', currentPlayer.id);

      // 2. Add to team_players
      await supabase.from('team_players').insert({
        team_id: winnerTeam.id,
        player_id: currentPlayer.player_id,
        room_id: roomId,
        price_paid: finalPrice
      });

      // 3. Deduct purse
      await supabase.from('teams').update({
        remaining_purse: winnerTeam.remaining_purse - finalPrice
      }).eq('id', winnerTeam.id);

      // 4. Reset auction state
      await supabase.from('auction_states').update({
        current_player_id: null,
        is_timer_running: false,
        current_bid: 0,
        current_team_id: null,
        timer_end: null
      }).eq('room_id', roomId);

      toast.success(`${currentPlayer.player?.name} SOLD to ${winnerTeam.short_name} for ₹${(finalPrice/100).toFixed(2)} Cr!`);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  // Check for timer end
  useEffect(() => {
    if (auctionState.isActive && auctionState.timeLeft === 0 && isAdmin) {
      markAsSold();
    }
  }, [auctionState.isActive, auctionState.timeLeft, isAdmin]);

  return {
    room,
    teams,
    currentPlayer,
    bids,
    auctionState,
    loading,
    userTeam,
    isAdmin,
    placeBid,
    startNextPlayer,
    markAsSold,
    completeAuction: async () => {
      if (!isAdmin) return;
      await supabase.from('auction_rooms').update({ status: 'completed' }).eq('id', roomId);
      toast('Auction Season Closed!', { icon: '🏆' });
    }
  };
}
