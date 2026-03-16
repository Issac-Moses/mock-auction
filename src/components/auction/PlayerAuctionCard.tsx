'use client';

import { Player } from '@/lib/types';
import { User, MapPin, BadgeInfo, IndianRupee } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PlayerAuctionCard({ player, status }: { player: Player, status: string }) {
  const roleColors = {
    BAT: 'role-bat',
    BOWL: 'role-bowl',
    AR: 'role-ar',
    WK: 'role-wk'
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={player.id}
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -20, opacity: 0 }}
        className="glass-card overflow-hidden auction-glow border-orange-500/20 font-body"
      >
        <div className="relative aspect-[4/5] bg-dark-800 overflow-hidden">
          {player.photo_url ? (
            <img 
              src={player.photo_url} 
              alt={player.name} 
              className="w-full h-full object-cover grayscale-[0.2] hover:grayscale-0 transition-all duration-700" 
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-dark-800 to-dark-700">
              <User size={60} className="text-white/10 md:w-20 md:h-20" />
            </div>
          )}
          
          {/* Status Overlay */}
          <div className="absolute top-3 right-3 md:top-4 md:right-4 z-20">
            <span className={`role-badge ${roleColors[player.role]} text-[10px] md:text-sm`}>
              {player.role}
            </span>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 bg-gradient-to-t from-[#0a0a0f] via-[#0a0a0f]/80 to-transparent">
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-black mb-2 tracking-tighter uppercase italic leading-none truncate">
              {player.name}
            </h2>
            <div className="flex flex-wrap items-center gap-3 md:gap-4 text-white/50 text-xs md:text-sm font-bold uppercase tracking-widest">
              <span className="flex items-center gap-1.5 border-r border-white/10 pr-3 md:pr-4">
                <MapPin size={14} className="text-orange-500" /> {player.country}
              </span>
              <span className="flex items-center gap-1.5">
                <BadgeInfo size={14} className="text-blue-500" /> {player.is_overseas ? 'Overseas' : 'Capped Indian'}
              </span>
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8 bg-[#0d0d15] grid grid-cols-2 gap-4 md:gap-6 border-t border-white/5">
          <div className="space-y-1">
            <p className="text-[9px] md:text-[10px] font-black text-white/30 uppercase tracking-[0.2em] leading-none mb-1">Base Price</p>
            <div className="flex items-center gap-1 text-xl md:text-2xl font-black text-gradient-gold leading-none">
               <IndianRupee size={20} className="md:w-6 md:h-6" />
               {(player.base_price / 100).toFixed(1)} Cr
            </div>
          </div>
          <div className="space-y-1 text-right">
             <p className="text-[9px] md:text-[10px] font-black text-white/30 uppercase tracking-[0.2em] leading-none mb-1">Lot / Category</p>
             <div className="text-xs md:text-base font-black text-blue-400 uppercase tracking-widest italic leading-none pt-1">SET 1 / MARQUEE</div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
