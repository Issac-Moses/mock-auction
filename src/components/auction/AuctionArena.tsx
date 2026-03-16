'use client';

import { useAuction } from '@/hooks/useAuction';
import PlayerAuctionCard from './PlayerAuctionCard';
import TeamsSidepanel from './TeamsSidepanel';
import Lobby from '../rooms/Lobby';
import TeamDashboard from '../dashboard/TeamDashboard';
import { IndianRupee, Timer, Gavel, History, ChevronRight, Play, Loader2, FastForward, RotateCcw, Trophy, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import React from 'react';

export default function AuctionArena({ roomId }: { roomId: string }) {
  const [activeTab, setActiveTab] = React.useState<'auction' | 'teams' | 'feed'>('auction');
  const { 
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
    completeAuction
  } = useAuction(roomId);

  if (loading || !room) return (
    <div className="h-[80vh] flex flex-col items-center justify-center">
      <Loader2 className="w-16 h-16 animate-spin text-orange-500 mb-6" />
      <h2 className="font-display text-2xl font-bold uppercase tracking-widest animate-pulse">Entering the Arena...</h2>
    </div>
  );

  if (room.status === 'waiting') {
    return <Lobby room={room} teams={teams} isAdmin={isAdmin} />;
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 h-full flex flex-col lg:flex-row gap-6 lg:gap-8 py-4 lg:py-8 animate-fade-in relative">
      {/* Mobile Tab Navigation */}
      <div className="lg:hidden flex border-b border-white/5 bg-[#0a0a0f]/80 sticky top-20 z-40 p-1 rounded-xl mb-4 backdrop-blur-xl">
        <button 
          onClick={() => setActiveTab('auction')}
          className={`flex-1 py-3 px-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${activeTab === 'auction' ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30' : 'text-white/40 hover:text-white/60'}`}
        >
          Arena
        </button>
        <button 
          onClick={() => setActiveTab('teams')}
          className={`flex-1 py-3 px-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${activeTab === 'teams' ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30' : 'text-white/40 hover:text-white/60'}`}
        >
          Teams
        </button>
        <button 
          onClick={() => setActiveTab('feed')}
          className={`flex-1 py-3 px-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${activeTab === 'feed' ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30' : 'text-white/40 hover:text-white/60'}`}
        >
          Feed
        </button>
      </div>

      {/* Sidebar: Teams (Hidden on mobile unless active) */}
      <aside className={`w-full lg:w-80 h-fit lg:h-[calc(100vh-160px)] sticky top-24 ${activeTab === 'teams' ? 'block' : 'hidden lg:block'}`}>
        <TeamsSidepanel teams={teams} />
      </aside>

      {/* Main Content Area */}
      <main className={`flex-grow flex flex-col gap-6 ${activeTab === 'auction' ? 'block' : 'hidden lg:block'}`}>
        {/* Top Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
          <div className="glass-card p-3 md:p-4 flex items-center gap-3 md:gap-4 bg-orange-500/5 border-orange-500/10">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-orange-500/20 flex items-center justify-center shrink-0">
              <IndianRupee size={18} className="text-orange-500" />
            </div>
            <div>
              <p className="text-[8px] md:text-[10px] font-black text-white/30 uppercase tracking-widest leading-none mb-1">Highest Bid</p>
              <div className="text-base md:text-xl font-black text-orange-500 leading-none">
                {(auctionState.currentBid || 0) / 100} Cr
              </div>
            </div>
          </div>
          <div className="glass-card p-3 md:p-4 flex items-center gap-3 md:gap-4 bg-blue-500/5 border-blue-500/10">
            <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center transition-colors shrink-0 ${auctionState.timeLeft < 5 ? 'bg-red-500/20 text-red-500 animate-pulse' : 'bg-blue-500/20 text-blue-500'}`}>
              <Timer size={18} />
            </div>
            <div>
              <p className="text-[8px] md:text-[10px] font-black text-white/30 uppercase tracking-widest leading-none mb-1">Time Left</p>
              <div className={`text-base md:text-2xl font-black leading-none ${auctionState.timeLeft < 5 ? 'text-red-500' : 'text-blue-500'}`}>
                 00:{auctionState.timeLeft.toString().padStart(2, '0')}
              </div>
            </div>
          </div>
          <div className="glass-card p-3 md:p-4 flex items-center gap-3 md:gap-4 border-white/5 col-span-2 md:col-span-1">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-green-500/10 flex items-center justify-center shrink-0">
              <Gavel size={18} className="text-green-500" />
            </div>
            <div>
              <p className="text-[8px] md:text-[10px] font-black text-white/30 uppercase tracking-widest leading-none mb-1">Bidding Team</p>
              <div className="text-base md:text-xl font-black text-white tracking-tight leading-none">
                {auctionState.currentBidTeam?.short_name || 'NO BIDS'}
              </div>
            </div>
          </div>
        </div>

        {/* Central Stage */}
        <div className="flex-grow flex flex-col xl:flex-row gap-6 lg:gap-8 items-center lg:items-start justify-center pt-2 md:pt-6">
          {currentPlayer ? (
            <>
              <div className="w-full max-w-sm lg:max-w-md xl:sticky xl:top-24">
                <PlayerAuctionCard player={currentPlayer.player!} status={currentPlayer.status} />
              </div>

              <div className="flex flex-col gap-6 w-full max-w-sm lg:max-w-md">
                <div className="glass-card p-6 md:p-8 border-orange-500/50 shadow-2xl bg-gradient-to-br from-orange-500/10 to-transparent">
                  <h3 className="font-display text-lg md:text-xl font-bold mb-4 md:mb-6 flex items-center gap-2">
                    <Gavel size={20} className="text-orange-500" /> PLACE BID
                  </h3>
                  
                  <div className="space-y-4 md:space-y-6">
                    <div className="bg-white/5 rounded-2xl p-4 md:p-6 border border-white/10 text-center">
                      <p className="text-[10px] md:text-xs font-bold text-white/30 uppercase tracking-widest mb-1 md:mb-2">Next Requirement</p>
                      <div className="text-3xl md:text-4xl font-black text-gradient-orange flex items-center justify-center gap-2 leading-none">
                        <IndianRupee size={24} className="md:w-7 md:h-7" />
                        {((auctionState.currentBid || 0) + (auctionState.currentBid ? 500 : 0)) / 100} Cr
                      </div>
                    </div>

                    <button 
                      onClick={placeBid}
                      disabled={!userTeam || !auctionState.isActive || auctionState.currentBidTeam?.id === userTeam?.id}
                      className="btn-primary w-full py-4 md:py-6 text-lg md:text-xl flex items-center justify-center gap-2 md:gap-3 shadow-orange-500/50 group"
                    >
                      <span className="font-black uppercase tracking-tighter">Bid for {userTeam?.short_name || 'N/A'}</span>
                      <ChevronRight size={20} className="group-hover:translate-x-2 transition-transform" />
                    </button>
                    
                    {!userTeam && (
                      <p className="text-center text-red-400 text-[10px] md:text-xs font-bold">Registration Required to Bid</p>
                    )}
                  </div>
                </div>

                {/* Admin Controls */}
                {isAdmin && (
                  <div className="flex gap-3 md:gap-4">
                     <button 
                      onClick={startNextPlayer} 
                      className="flex-1 btn-secondary py-3 md:py-4 flex items-center justify-center gap-2 text-[10px] md:text-xs font-bold uppercase tracking-widest"
                     >
                       <FastForward size={16} /> Next
                     </button>
                     <button 
                      onClick={completeAuction} 
                      className="flex-1 btn-danger py-3 md:py-4 flex items-center justify-center gap-2 text-[10px] md:text-xs font-bold uppercase tracking-widest"
                     >
                       <Trophy size={16} /> Finish
                     </button>
                  </div>
                )}
              </div>
            </>
          ) : (
             <div className="text-center py-20 px-10 glass-card bg-orange-500/5 items-center flex flex-col gap-6 w-full">
                <div className="w-24 h-24 bg-orange-500/10 rounded-3xl flex items-center justify-center border border-orange-500/20">
                   <Play size={40} className="text-orange-500 ml-2" />
                </div>
                <div>
                   <h2 className="text-3xl font-display font-black mb-2 tracking-tighter uppercase italic">Ready to Roll?</h2>
                   <p className="text-white/40 max-w-md mx-auto">The auction floor is ready. As the administrator, you can bring the first player to the stage.</p>
                </div>
                {isAdmin && (
                  <button 
                   onClick={startNextPlayer}
                   className="btn-primary py-4 px-12 text-lg shadow-orange-500/30"
                  >
                    Start First Player
                  </button>
                )}
             </div>
          )}
        </div>

        {/* Bottom Section: My Team Dashboard */}
        {userTeam && (
          <div className="mt-12">
            <h3 className="font-display text-2xl font-black mb-6 tracking-tighter uppercase italic flex items-center gap-3">
              <Award className="text-orange-500" /> FRANCHISE <span className="text-white/20">DASHBOARD</span>
            </h3>
            <TeamDashboard teamId={userTeam.id} />
          </div>
        )}
      </main>

      {/* Live Feed (Hidden on mobile unless active) */}
      <aside className={`w-full lg:w-80 h-fit lg:h-[calc(100vh-160px)] lg:sticky lg:top-24 ${activeTab === 'feed' ? 'block' : 'hidden lg:block'}`}>
         <div className="glass-card p-5 md:p-6 h-full flex flex-col">
            <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
              <History size={14} /> LIVE FEED
            </h4>
            <div className="flex-grow space-y-3 overflow-y-auto custom-scrollbar min-h-[400px] lg:min-h-0">
               {bids.length > 0 ? bids.map((bid, idx) => (
                 <div key={bid.id} className={`flex items-center justify-between p-3 rounded-xl border leading-none animate-slide-up ${idx === 0 ? 'bg-orange-500/10 border-orange-500/30' : 'bg-white/5 border-white/5'}`}>
                    <span className="font-bold text-xs md:text-sm tracking-tight">{teams.find(t => t.id === bid.team_id)?.short_name}</span>
                    <span className={`text-xs font-mono font-bold ${idx === 0 ? 'text-orange-500' : 'text-white/40'}`}>
                      ₹{(bid.amount / 100).toFixed(2)} Cr
                    </span>
                 </div>
               )) : (
                 <div className="h-full flex items-center justify-center text-white/10 text-xs uppercase font-bold tracking-widest py-20">
                   NO BIDS YET
                 </div>
               )}
            </div>
         </div>
      </aside>
    </div>
  );
}
