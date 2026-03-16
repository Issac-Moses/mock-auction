import Link from 'next/link';
import { AuctionRoom } from '@/lib/types';
import { Users, Shield, Trophy, ArrowRight, Lock, Globe } from 'lucide-react';

export default function RoomCard({ room }: { room: AuctionRoom & { teams_count?: number, members_count?: number } }) {
  const statusColors = {
    waiting: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    active: 'bg-green-500/10 text-green-400 border-green-500/20 animate-pulse',
    paused: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    completed: 'bg-white/5 text-white/40 border-white/10',
  };

  return (
    <div className="glass-card p-5 md:p-6 hover:border-orange-500/30 transition-all duration-300 group font-body">
      <div className="flex justify-between items-start mb-4 md:mb-6">
        <div className="min-w-0 pr-2">
          <div className={`px-2.5 py-0.5 md:px-3 md:py-1 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-widest border mb-3 w-fit ${statusColors[room.status]}`}>
            {room.status}
          </div>
          <h3 className="font-display text-lg md:text-xl font-bold group-hover:text-orange-500 transition-colors uppercase tracking-tight line-clamp-1 leading-tight">
            {room.name}
          </h3>
          <p className="text-white/30 text-[10px] md:text-xs font-mono mt-1 uppercase tracking-tighter">Code: {room.room_code}</p>
        </div>
        <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-orange-500/10 group-hover:border-orange-500/20 transition-all shrink-0">
          <Trophy className="text-white/20 group-hover:text-orange-500 w-5 h-5 md:w-6 md:h-6" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:gap-4 mb-6 md:mb-8">
        <div className="bg-white/5 p-2.5 md:p-3 rounded-xl border border-white/5">
          <div className="flex items-center gap-2 text-white/30 text-[9px] md:text-[10px] font-black uppercase mb-1 tracking-widest">
            <Users size={12} /> Teams
          </div>
          <div className="text-base md:text-lg font-black italic">10 / {room.max_teams}</div>
        </div>
        <div className="bg-white/5 p-2.5 md:p-3 rounded-xl border border-white/5">
          <div className="flex items-center gap-2 text-white/30 text-[9px] md:text-[10px] font-black uppercase mb-1 tracking-widest">
            {room.visibility === 'public' ? <Globe size={12} /> : <Lock size={12} />} Visibility
          </div>
          <div className="text-base md:text-lg font-black italic capitalize leading-none pt-0.5">{room.visibility}</div>
        </div>
      </div>

      <Link 
        href={`/rooms/${room.id}`}
        className="w-full btn-secondary py-3 text-xs md:text-sm flex items-center justify-center gap-2 group/btn hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all font-black uppercase tracking-widest"
      >
        Enter Arena
        <ArrowRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
      </Link>
    </div>
  );
}
