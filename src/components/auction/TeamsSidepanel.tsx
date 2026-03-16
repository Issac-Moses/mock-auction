'use client';

import { Team } from '@/lib/types';
import { IndianRupee, Users, Plus } from 'lucide-react';

export default function TeamsSidepanel({ teams }: { teams: Team[] }) {
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display text-xl font-bold tracking-tight">FRANCHISES</h3>
        <span className="text-xs bg-white/5 border border-white/10 px-2 py-1 rounded text-white/40 font-mono">
          {teams.length} / 10
        </span>
      </div>

      <div className="flex-grow space-y-3 overflow-y-auto pr-2 custom-scrollbar">
        {teams.map((team) => (
          <div 
            key={team.id}
            className="glass-card p-4 border-l-4 transition-all hover:translate-x-1"
            style={{ borderLeftColor: team.primary_color }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center p-1 border border-white/5">
                  <img src={team.logo_url} alt={team.name} className="w-full h-full object-contain" />
                </div>
                <div>
                  <h4 className="font-bold text-sm tracking-tight">{team.name}</h4>
                  <div className="flex items-center gap-2 mt-1">
                     <span className="text-[10px] bg-white/5 text-white/40 px-1.5 py-0.5 rounded font-bold">{team.short_name}</span>
                     {team.user_id && <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_5px_#22c55e]"></span>}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
               <div className="flex-1">
                  <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">Purse Left</p>
                  <div className="flex items-center gap-0.5 text-sm font-bold text-gradient-gold">
                    <IndianRupee size={12} /> {(team.remaining_purse / 100).toFixed(2)} Cr
                  </div>
               </div>
               <div className="w-px h-8 bg-white/10"></div>
               <div className="flex-1 text-right">
                  <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">Squad</p>
                  <div className="text-sm font-bold flex items-center justify-end gap-1">
                    <Users size={12} className="text-blue-400" />
                    <span>0 / {team.squad_limit}</span>
                  </div>
               </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
