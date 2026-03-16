'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Team, TeamPlayer, Player, AuctionRoom } from '@/lib/types';
import { Trophy, Download, Users, IndianRupee, ArrowLeft, Award, Star } from 'lucide-react';
import Link from 'next/link';

export default function AuctionResults({ roomId }: { roomId: string }) {
  const [room, setRoom] = useState<AuctionRoom | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [teamPlayers, setTeamPlayers] = useState<Record<string, (TeamPlayer & { player: Player })[]>>({});
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      const { data: roomData } = await supabase.from('auction_rooms').select('*').eq('id', roomId).single();
      const { data: teamsData } = await supabase.from('teams').select('*').eq('room_id', roomId);
      const { data: tpData } = await supabase.from('team_players').select('*, player:player_id(*)').eq('room_id', roomId);

      setRoom(roomData);
      setTeams(teamsData || []);
      
      const grouped: Record<string, (TeamPlayer & { player: Player })[]> = {};
      tpData?.forEach(tp => {
        if (!grouped[tp.team_id]) grouped[tp.team_id] = [];
        grouped[tp.team_id].push(tp as any);
      });
      setTeamPlayers(grouped);
      setLoading(false);
    };

    fetchData();
  }, [roomId]);

  const downloadSquads = () => {
    const data = teams.map(team => ({
      team: team.name,
      spent: ((team.initial_purse - team.remaining_purse) / 100).toFixed(2) + ' Cr',
      squad: (teamPlayers[team.id] || []).map(tp => `${tp.player.name} (${tp.player.role}) - ₹${(tp.price_paid/100).toFixed(2)} Cr`).join(', ')
    }));
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `auction-results-${room?.name || 'room'}.json`;
    a.click();
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
       <div className="flex flex-col items-center gap-4">
          <Trophy className="w-12 h-12 text-orange-500 animate-bounce" />
          <h2 className="font-display text-xl font-bold uppercase tracking-widest text-white/40">Calculating Results...</h2>
       </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-16 animate-fade-in font-body">
      <div className="text-center mb-10 md:mb-16">
         <div className="inline-flex items-center gap-2 bg-orange-500/10 text-orange-500 px-4 py-2 rounded-full text-[10px] md:text-sm font-black uppercase tracking-widest border border-orange-500/20 mb-6">
            <Trophy size={16} /> Season Finale
         </div>
         <h1 className="font-display text-4xl md:text-7xl font-black tracking-tighter mb-4 italic uppercase leading-none">
            AUCTION <span className="text-white/20">RECAP</span>
          </h1>
          <p className="text-white/40 max-w-2xl mx-auto text-sm md:text-lg leading-relaxed px-4">
            The hammer has fallen. Here are the final squads for {room?.name}.
          </p>
      </div>

      <div className="flex flex-col sm:flex-row justify-center gap-3 md:gap-4 mb-12">
         <button onClick={downloadSquads} className="btn-primary flex items-center justify-center gap-2 py-3 px-6 md:px-8 text-sm md:text-base">
            <Download size={18} /> Download Results
         </button>
         <Link href="/rooms" className="btn-secondary flex items-center justify-center gap-2 py-3 px-6 md:px-8 text-sm md:text-base">
            <ArrowLeft size={18} /> Back to Rooms
         </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
         {teams.map(team => {
            const squad = teamPlayers[team.id] || [];
            const spent = team.initial_purse - team.remaining_purse;
            
            return (
              <div key={team.id} className="glass-card overflow-hidden border-white/5 hover:border-orange-500/20 transition-all group">
                 <div className="p-4 md:p-6 border-b border-white/5 bg-gradient-to-br from-white/5 to-transparent flex items-center justify-between">
                    <div className="flex items-center gap-3 md:gap-4 overflow-hidden">
                       <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-white/5 p-1.5 border border-white/10 group-hover:scale-110 transition-transform shrink-0">
                         <img src={team.logo_url} alt={team.name} className="w-full h-full object-contain" />
                       </div>
                       <div className="min-w-0">
                         <h3 className="font-bold text-sm md:text-lg tracking-tight leading-none truncate">{team.name}</h3>
                         <p className="text-[9px] md:text-[10px] font-black text-white/30 uppercase tracking-widest mt-1.5 leading-none">
                            Spent: ₹{(spent/100).toFixed(2)} Cr
                         </p>
                       </div>
                    </div>
                    <div className="text-right shrink-0">
                       <div className="text-xl md:text-2xl font-black text-orange-500 leading-none">{squad.length}</div>
                       <p className="text-[8px] md:text-[9px] font-bold text-white/20 uppercase">Players</p>
                    </div>
                 </div>
                 
                 <div className="p-3 md:p-4 space-y-2 max-h-72 md:max-h-80 overflow-y-auto custom-scrollbar bg-[#0a0a0f]/50">
                    {squad.length > 0 ? squad.map(tp => (
                      <div key={tp.id} className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                         <div className="flex items-center gap-2 md:gap-3 overflow-hidden">
                            <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-dark-800 flex items-center justify-center text-[9px] md:text-[10px] font-black border border-white/10 shrink-0 uppercase italic text-blue-400">
                               {tp.player.role}
                            </div>
                            <span className="text-xs md:text-sm font-medium truncate">{tp.player.name}</span>
                         </div>
                         <span className="text-[10px] md:text-xs font-mono font-bold text-white/40 shrink-0 ml-2">₹{(tp.price_paid/100).toFixed(2)} Cr</span>
                      </div>
                    )) : (
                      <div className="py-12 flex flex-col items-center justify-center opacity-10">
                         <Users size={32} />
                         <p className="text-[10px] font-bold uppercase mt-2">Empty Squad</p>
                      </div>
                    )}
                 </div>
              </div>
            );
         })}
      </div>
    </div>
  );
}
