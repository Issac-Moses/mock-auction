'use client';

import Link from 'next/link';
import { Trophy, Users, Shield, Zap, ArrowRight, Play, LayoutDashboard } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LandingPage() {
  const features = [
    {
      icon: <Zap className="w-8 h-8 text-orange-500" />,
      title: 'REALTIME BIDDING',
      desc: 'Experience zero-latency updates with our high-frequency bidding engine using Supabase Realtime.'
    },
    {
      icon: <Users className="w-8 h-8 text-blue-500" />,
      title: 'MULTIPLAYER LOBBY',
      desc: 'Host auctions with friends. Choose teams and manage squads in real-time with up to 10 players.'
    },
    {
      icon: <LayoutDashboard className="w-8 h-8 text-green-500" />,
      title: 'FRANCHISE HUB',
      desc: 'Detailed team analytics, purse management, and dynamic squad insights for a deep strategy game.'
    }
  ];

  return (
    <div className="relative overflow-hidden bg-[#0a0a0f]">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center pt-20 px-6 overflow-hidden">
        {/* Background Visual Enhancements */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-[120px] -z-10 animate-pulse-slow"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] -z-10 animate-pulse-slow delay-1000"></div>
        
        <div className="max-w-7xl mx-auto text-center z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 bg-orange-500/10 text-orange-500 px-4 py-2 rounded-full text-[10px] md:text-xs font-black uppercase tracking-[0.2em] border border-orange-500/20 mb-8">
              <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
              Live Auction Experience
            </div>
            <h1 className="font-display text-5xl md:text-8xl lg:text-9xl font-black tracking-tighter mb-6 italic uppercase leading-[0.9]">
              THE ULTIMATE <br />
              <span className="text-gradient-orange">MOCK AUCTION</span>
            </h1>
            <p className="text-white/40 max-w-2xl mx-auto text-base md:text-xl lg:text-2xl font-medium leading-relaxed mb-10">
              Host IPL-style multiplayer mock auctions. Built for franchises, by enthusiasts. Experience the hammer fall in real-time.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 md:gap-6">
              <Link href="/rooms" className="btn-primary w-full sm:w-auto px-10 py-5 text-lg flex items-center justify-center gap-3">
                <Trophy size={20} /> Get Started
              </Link>
              <Link href="/auth" className="btn-secondary w-full sm:w-auto px-10 py-5 text-lg flex items-center justify-center gap-3">
                <LayoutDashboard size={20} /> Join Room
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-6 md:px-12 relative overflow-hidden border-t border-white/5">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -10 }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-8 md:p-10 border-white/5 hover:border-orange-500/20 transition-all group"
            >
              <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-6 border border-white/10 group-hover:bg-orange-500/10 transition-colors">
                {feature.icon}
              </div>
              <h3 className="font-display text-lg md:text-xl font-bold mb-4 italic uppercase tracking-wider">{feature.title}</h3>
              <p className="text-white/40 text-sm md:text-base leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 border-t border-white/5 bg-[#0d0d15]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-12 text-center">
            <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
              <div className="font-display text-5xl md:text-6xl font-black text-orange-500 mb-2 italic">500+</div>
              <div className="text-white/40 uppercase tracking-widest text-xs font-bold">Total Players</div>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
              <div className="font-display text-5xl md:text-6xl font-black text-blue-500 mb-2 italic">10K+</div>
              <div className="text-white/40 uppercase tracking-widest text-xs font-bold">Successful Bids</div>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }}>
              <div className="font-display text-5xl md:text-6xl font-black text-green-500 mb-2 italic">1.5K+</div>
              <div className="text-white/40 uppercase tracking-widest text-xs font-bold">Hosted Rooms</div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
