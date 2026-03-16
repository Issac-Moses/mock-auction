'use client';

import Link from 'next/link';
import { LayoutDashboard, Users, Trophy, LogOut, LogIn, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { User } from '@supabase/supabase-js';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase.auth]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Trophy className="text-white w-7 h-7" />
            </div>
            <span className="font-display text-2xl font-bold tracking-tighter">
              IPL<span className="text-orange-500">MOCK</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/rooms" className="text-white/70 hover:text-white font-medium flex items-center gap-2 transition-colors">
              <LayoutDashboard size={18} />
              Rooms
            </Link>
            <Link href="/rooms?create=true" className="text-white/70 hover:text-white font-medium flex items-center gap-2 transition-colors">
              <Plus size={18} />
              Create Room
            </Link>
            
            {user ? (
              <div className="flex items-center gap-4 pl-4 border-l border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                    <span className="text-sm font-bold">{user.email?.[0].toUpperCase()}</span>
                  </div>
                  <span className="hidden lg:inline text-sm font-medium text-white/80">{user.email?.split('@')[0]}</span>
                </div>
                <button 
                  onClick={handleSignOut}
                  className="p-2 hover:bg-white/10 rounded-lg text-white/50 hover:text-red-400 transition-all"
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <Link href="/auth" className="btn-primary py-2.5 px-6 text-sm">
                Join Auction
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[#0a0a0f]/95 backdrop-blur-2xl border-b border-white/5 overflow-hidden"
          >
            <div className="px-6 py-8 space-y-4">
              <Link 
                href="/rooms" 
                className="flex items-center gap-4 text-white/60 hover:text-white p-4 rounded-2xl hover:bg-white/5 transition-all group"
                onClick={() => setIsOpen(false)}
              >
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center group-hover:bg-orange-500/20 transition-colors">
                  <Trophy size={20} className="text-orange-500" />
                </div>
                <span className="font-display font-bold uppercase tracking-widest text-sm">Join Auction</span>
              </Link>
              <Link 
                href="/rooms?create=true" 
                className="flex items-center gap-4 text-white/60 hover:text-white p-4 rounded-2xl hover:bg-white/5 transition-all group"
                onClick={() => setIsOpen(false)}
              >
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                  <LayoutDashboard size={20} className="text-blue-500" />
                </div>
                <span className="font-display font-bold uppercase tracking-widest text-sm">Create Room</span>
              </Link>
              
              <div className="pt-4 mt-4 border-t border-white/10">
                {user ? (
                  <button 
                    onClick={() => { handleSignOut(); setIsOpen(false); }}
                    className="w-full flex items-center gap-4 text-red-400 p-4 rounded-2xl hover:bg-red-500/10 transition-all font-display font-bold uppercase tracking-widest text-sm"
                  >
                    <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                      <LogOut size={20} />
                    </div>
                    Sign Out
                  </button>
                ) : (
                  <Link 
                    href="/auth" 
                    className="flex items-center gap-4 text-orange-500 p-4 rounded-2xl hover:bg-orange-500/10 transition-all"
                    onClick={() => setIsOpen(false)}
                  >
                    <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                      <LogIn size={20} />
                    </div>
                    <span className="font-display font-bold uppercase tracking-widest text-sm">Sign In</span>
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

import { Plus } from 'lucide-react';
