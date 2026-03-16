'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Team, TeamPlayer, Player } from '@/lib/types';
import { IndianRupee, Users, Shield, Briefcase, ChevronRight, Award, Globe } from 'lucide-react';

export default function TeamDashboard({ teamId }: { teamId: string }) {
  const [team, setTeam] = useState<Team | null>(null);
  const [players, setPlayers] = useState<(TeamPlayer & { player: Player })[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      const { data: teamData } = await supabase
        .from('teams')
        .select('*')
        .eq('id', teamId)
        .single();
      
      const { data: playersData } = await supabase
        .from('team_players')
        .select('*, player:player_id(*)')
        .eq('team_id', teamId);

      setTeam(teamData);
      setPlayers(playersData || []);
      setLoading(false);
    };

    fetchData();

    // Subscribe to updates
    const channel = supabase
      .channel(`team-dash-${teamId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'team_players', filter: `team_id=eq.${teamId}` }, fetchData)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'teams', filter: `id=eq.${teamId}` }, fetchData)
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [teamId]);

  if (loading || !team) return null;

  const stats = {
    total: players.length,
    bat: players.filter(p => p.player.role === 'BAT').length,
    bowl: players.filter(p => p.player.role === 'BOWL').length,
    ar: players.filter(p => p.player.role === 'AR').length,
    wk: players.filter(p => p.player.role === 'WK').length,
    overseas: players.filter(p => p.player.is_overseas).length,
  };

  return (
    <div className="glass-card p-4 md:p-8 border-white/10 shadow-xl bg-dark-850/50 backdrop-blur-xl">
      <div className="flex flex-col lg:flex-row gap-6 md:gap-8 items-start">
        {/* Left: Team Info & Stats */}
        <div className="w-full lg:w-80 space-y-6 md:space-y-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-white/5 p-2 border border-white/10 shadow-lg">
              <img src={team.logo_url} alt={team.name} className="w-full h-full object-contain" />
            </div>
            <div>
              <h2 className="font-display text-xl md:text-2xl font-black italic tracking-tighter leading-none uppercase">{team.name}</h2>
              <p className="text-white/30 text-[10px] font-bold uppercase tracking-[0.2em] mt-2">Franchise Hub</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-white/5 rounded-2xl p-4 md:p-5 border border-white/5">
              <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1 leading-none">Available Purse</p>
              <div className="text-2xl md:text-3xl font-black text-gradient-gold flex items-center gap-1 leading-none py-1">
                 <IndianRupee size={22} className="md:w-6 md:h-6" />
                 {(team.remaining_purse / 100).toFixed(2)} Cr
              </div>
              <div className="w-full bg-white/5 h-1.5 rounded-full mt-4 overflow-hidden border border-white/5">
                <div 
                  className="h-full bg-orange-500 transition-all duration-1000 shadow-[0_0_10px_#f97316]" 
                  style={{ width: `${(team.remaining_purse / team.initial_purse) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1 leading-none">Squad</p>
                <div className="font-bold flex items-center gap-2 text-sm md:text-base">
                  <Users size={14} className="text-blue-400" />
                  {stats.total} / {team.squad_limit}
                </div>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1 leading-none">Overseas</p>
                <div className="font-bold flex items-center gap-2 text-sm md:text-base">
                  <Globe size={14} className="text-purple-400" />
                  {stats.overseas} / {team.overseas_limit}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
             <p className="text-[10px] font-black text-white/30 uppercase tracking-widest ml-1">Composition</p>
             <div className="flex flex-wrap gap-1.5">
                <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">{stats.bat} BAT</span>
                <span className="bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">{stats.bowl} BOWL</span>
                <span className="bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">{stats.ar} AR</span>
                <span className="bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">{stats.wk} WK</span>
             </div>
          </div>
        </div>

        {/* Right: Squad List */}
        <div className="flex-grow w-full mt-4 lg:mt-0">
           <div className="flex items-center justify-between mb-4 md:mb-6">
              <h3 className="font-display text-lg md:text-xl font-bold tracking-tight uppercase italic text-white/80">SQUAD</h3>
              <button className="text-[9px] font-black uppercase text-white/40 hover:text-white transition-colors flex items-center gap-1 tracking-widest">
                 View All <ChevronRight size={12} />
              </button>
           </div>

           <div className="space-y-2 max-h-[400px] md:max-h-[460px] overflow-y-auto pr-2 custom-scrollbar">
              {players.length > 0 ? [...players].reverse().map((tp) => (
                <div key={tp.id} className="flex items-center justify-between p-3 md:p-4 rounded-xl md:rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all group">
                   <div className="flex items-center gap-3 md:gap-4">
                      <div className="w-10 h-10 rounded-lg bg-dark-800 overflow-hidden border border-white/10 group-hover:border-orange-500/30 transition-colors shrink-0">
                        {tp.player.photo_url ? (
                          <img src={tp.player.photo_url} alt={tp.player.name} className="w-full h-full object-cover" />
                        ) : (
                          <Users size={18} className="m-auto mt-2 text-white/10" />
                        )}
                      </div>
                      <div className="min-w-0">
                         <h4 className="font-bold text-xs md:text-sm truncate">{tp.player.name}</h4>
                         <div className="flex items-center gap-2 mt-0.5 md:mt-1">
                            <span className="text-[9px] font-black text-blue-400/80 uppercase tracking-tighter">{tp.player.role}</span>
                            <span className="w-0.5 h-0.5 rounded-full bg-white/20"></span>
                            <span className="text-[9px] font-bold text-white/20 uppercase truncate">{tp.player.country}</span>
                         </div>
                      </div>
                   </div>
                   <div className="text-right shrink-0 ml-2">
                      <p className="text-[8px] font-black text-white/20 uppercase tracking-widest mb-0.5 leading-none">Price Paid</p>
                      <div className="text-xs md:text-sm font-black text-orange-500/80 italic leading-none">
                         ₹{(tp.price_paid / 100).toFixed(2)} Cr
                      </div>
                   </div>
                </div>
              )) : (
                <div className="h-40 md:h-60 flex flex-col items-center justify-center opacity-10 border-2 border-dashed border-white/10 rounded-2xl md:rounded-3xl">
                   <Award size={32} className="mb-2" />
                   <p className="text-[10px] font-bold uppercase tracking-widest">Empty Squad</p>
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
}
