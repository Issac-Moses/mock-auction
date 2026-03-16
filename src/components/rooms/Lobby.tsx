'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { AuctionRoom, Team, RoomMember, User } from '@/lib/types';
import { Users, Shield, Play, Lock, Copy, Check, LogOut, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Lobby({ room, teams, isAdmin }: { room: AuctionRoom, teams: Team[], isAdmin: boolean }) {
  const [members, setMembers] = useState<(RoomMember & { user?: User })[]>([]);
  const [loading, setLoading] = useState(true);
  const [copying, setCopying] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchMembers();

    const channel = supabase
      .channel(`lobby-${room.id}`)
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'room_members',
        filter: `room_id=eq.${room.id}`
      }, () => fetchMembers())
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'teams',
        filter: `room_id=eq.${room.id}`
      }, () => fetchMembers())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [room.id]);

  const fetchMembers = async () => {
    const { data } = await supabase
      .from('room_members')
      .select('*, user:user_id(*)')
      .eq('room_id', room.id);
    setMembers(data || []);
    setLoading(false);
  };

  const copyCode = () => {
    navigator.clipboard.writeText(room.room_code);
    setCopying(true);
    toast.success('Room code copied!');
    setTimeout(() => setCopying(false), 2000);
  };

  const joinTeam = async (teamId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Check if team already taken
    const team = teams.find(t => t.id === teamId);
    if (team?.user_id && team.user_id !== user.id) {
      toast.error('Team already taken!');
      return;
    }

    try {
      // 1. Update team assignment in room_members
      await supabase
        .from('room_members')
        .update({ team_id: teamId })
        .eq('room_id', room.id)
        .eq('user_id', user.id);

      // 2. Update user_id in teams
      await supabase
        .from('teams')
        .update({ user_id: user.id })
        .eq('id', teamId);

      // 3. Clear from other teams if any
      await supabase
        .from('teams')
        .update({ user_id: null })
        .eq('room_id', room.id)
        .eq('user_id', user.id)
        .not('id', 'eq', teamId);

      toast.success(`Joined ${team?.name}`);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const startAuction = async () => {
    // Logic to select initial set of players for this room
    setLoading(true);
    try {
      // 1. Get random players (e.g., 200 players)
      const { data: allPlayers } = await supabase
        .from('players')
        .select('id')
        .limit(200);

      if (!allPlayers) throw new Error('No players found to auction');

      // 2. Insert into auction_players
      const auctionPlayers = allPlayers.map((p, idx) => ({
        room_id: room.id,
        player_id: p.id,
        status: 'pending',
        lot_number: idx + 1
      }));

      await supabase.from('auction_players').insert(auctionPlayers);

      // 3. Update room status
      await supabase
        .from('auction_rooms')
        .update({ status: 'active' })
        .eq('id', room.id);

      toast.success('Auction is live!');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12 animate-fade-in font-body">
      {/* Header */}
      <div className="glass-card p-6 md:p-10 mb-8 md:mb-12 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8 border-orange-500/20 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-[100px] -z-10"></div>
        
        <div className="flex flex-col md:flex-row items-center gap-4 md:gap-6 text-center md:text-left">
          <div className="w-16 h-16 md:w-20 md:h-20 bg-orange-500 rounded-2xl md:rounded-3xl flex items-center justify-center shadow-lg shadow-orange-500/20">
            <Shield size={32} className="text-white md:w-10 md:h-10" />
          </div>
          <div>
            <h1 className="font-display text-2xl md:text-4xl font-black mb-1 md:mb-2 tracking-tighter uppercase italic leading-none">{room.name}</h1>
            <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4">
               <button 
                onClick={copyCode}
                className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 md:px-4 md:py-2 rounded-xl text-xs md:text-sm font-mono hover:bg-white/10 transition-all font-bold group"
               >
                 {copying ? <Check size={14} className="text-green-500" /> : <Copy size={14} className="text-white/30 group-hover:text-white" />}
                 {room.room_code}
               </button>
               <span className="text-white/20 text-[10px] md:text-sm font-black uppercase tracking-widest">ROOM LOBBY</span>
            </div>
          </div>
        </div>

        {isAdmin ? (
          <button 
            onClick={startAuction}
            disabled={loading}
            className="btn-primary w-full md:w-auto py-3 md:py-4 px-6 md:px-10 text-base md:text-lg flex items-center justify-center gap-3 shadow-orange-500/40"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Play />}
            START AUCTION
          </button>
        ) : (
          <div className="w-full md:w-auto flex items-center justify-center gap-3 bg-blue-500/10 text-blue-400 px-6 py-3 md:py-4 rounded-2xl border border-blue-500/20">
             <Loader2 className="animate-spin" size={18} />
             <span className="font-bold uppercase tracking-widest text-xs md:text-sm">Waiting for Admin...</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
        {/* Members List */}
        <div className="lg:col-span-1 order-2 lg:order-1">
          <div className="flex items-center justify-between mb-4 md:mb-6">
             <h3 className="font-display text-lg md:text-xl font-bold tracking-tight uppercase italic">PARTICIPANTS</h3>
             <span className="text-[10px] bg-white/5 px-2 py-1 rounded text-white/40 font-bold uppercase tracking-tighter">{members.length} ONLINE</span>
          </div>
          <div className="glass-card p-4 space-y-2 md:space-y-3">
             {members.length > 0 ? members.map(member => (
               <div key={member.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center border border-white/10">
                       <span className="text-xs font-bold uppercase">{member.user?.username?.[0] || 'U'}</span>
                    </div>
                    <span className="font-medium text-xs md:text-sm text-white/80">{member.user?.username}</span>
                  </div>
                  {member.team_id && (
                    <span className="text-[9px] md:text-[10px] font-black bg-orange-500/20 text-orange-500 px-2 py-0.5 md:py-1 rounded-md border border-orange-500/10 uppercase italic">
                      {teams.find(t => t.id === member.team_id)?.short_name}
                    </span>
                  )}
               </div>
             )) : (
               <div className="py-12 text-center text-white/10 font-bold uppercase tracking-widest text-xs">No one here yet...</div>
             )}
          </div>
        </div>

        {/* Team Selection */}
        <div className="lg:col-span-2 order-1 lg:order-2">
          <h3 className="font-display text-lg md:text-xl font-bold tracking-tight mb-4 md:mb-6 uppercase italic">Select Franchise</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
             {teams.map(team => (
               <div 
                key={team.id}
                onClick={() => joinTeam(team.id)}
                className={`glass-card p-4 md:p-6 flex items-center justify-between cursor-pointer transition-all duration-300 border-l-4 group ${team.user_id ? 'opacity-60 grayscale' : 'hover:scale-[1.02] hover:border-orange-500/30'}`}
                style={{ borderLeftColor: team.primary_color }}
               >
                  <div className="flex items-center gap-3 md:gap-4">
                     <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-white/5 p-1 border border-white/10">
                        <img src={team.logo_url} alt={team.name} className="w-full h-full object-contain" />
                     </div>
                     <div>
                        <h4 className="font-bold tracking-tight text-sm md:text-base leading-none mb-1">{team.name}</h4>
                        <p className="text-[10px] text-white/30 uppercase tracking-widest font-black leading-none">{team.short_name}</p>
                     </div>
                  </div>
                  {team.user_id ? (
                    <div className="flex items-center gap-2">
                       <span className="text-[9px] font-bold text-white/40 uppercase tracking-tighter">Taken</span>
                       <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                    </div>
                  ) : (
                    <button className="text-[9px] font-black uppercase tracking-widest text-orange-500 border border-orange-500/30 px-2.5 py-1.5 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-all">
                      Select
                    </button>
                  )}
               </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
}
