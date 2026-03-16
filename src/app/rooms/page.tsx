'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { AuctionRoom } from '@/lib/types';
import RoomCard from '@/components/rooms/RoomCard';
import CreateRoom from '@/components/rooms/CreateRoom';
import { Plus, Search, Trophy, Loader2, Sparkles } from 'lucide-react';

export default function RoomsPage() {
  const [rooms, setRooms] = useState<AuctionRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState('');
  const supabase = createClient();

  useEffect(() => {
    fetchRooms();

    const channel = supabase
      .channel('rooms-all')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'auction_rooms' }, () => {
        fetchRooms();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchRooms = async () => {
    const { data, error } = await supabase
      .from('auction_rooms')
      .select('*')
      .eq('visibility', 'public')
      .order('created_at', { ascending: false });

    if (error) console.error(error);
    else setRooms(data || []);
    setLoading(false);
  };

  const filteredRooms = rooms.filter(room => 
    room.name.toLowerCase().includes(search.toLowerCase()) ||
    room.room_code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-16 font-body">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10 md:mb-16">
        <div>
          <div className="inline-flex items-center gap-2 text-orange-500 text-[10px] md:text-xs font-black uppercase tracking-[0.4em] mb-4">
            <Sparkles size={14} className="md:w-4 md:h-4" /> Live Arenas
          </div>
          <h1 className="font-display text-4xl md:text-7xl font-black tracking-tighter uppercase italic leading-none">
            AUCTION <span className="text-white/20">ROOMS</span>
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="relative group flex-grow sm:flex-grow-0">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-orange-500 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search rooms..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-12 sm:w-64 lg:w-80 h-14 md:h-16"
            />
          </div>
          <button 
            onClick={() => setShowCreate(true)}
            className="btn-primary py-4 px-8 h-14 md:h-16 flex items-center justify-center gap-2 whitespace-nowrap shadow-orange-500/30"
          >
            <Plus size={20} /> <span className="font-black uppercase tracking-tighter">New Room</span>
          </button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 md:py-48 opacity-50">
          <Loader2 className="w-12 h-12 md:w-16 md:h-16 animate-spin text-orange-500 mb-6" />
          <h2 className="font-display uppercase tracking-widest text-xs md:text-sm font-black italic">Scanning Arenas...</h2>
        </div>
      ) : filteredRooms.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8 animate-slide-up">
          {filteredRooms.map(room => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      ) : (
        <div className="glass-card py-24 md:py-40 flex flex-col items-center justify-center text-center px-6">
          <div className="w-20 h-20 md:w-24 md:h-24 bg-white/5 rounded-full flex items-center justify-center mb-8 border border-white/10">
            <Trophy className="text-white/10 w-10 h-10 md:w-12 md:h-12" />
          </div>
          <h3 className="text-2xl md:text-3xl font-display font-black mb-4 uppercase italic">No Arenas Found</h3>
          <p className="text-white/40 max-w-md mx-auto mb-10 text-sm md:text-base leading-relaxed">
            {search ? `We couldn't find any rooms matching "${search}". Maybe try a different code?` : "There are no public auction rooms active right now. Why not create one?"}
          </p>
          <button 
            onClick={() => setShowCreate(true)}
            className="btn-secondary py-4 px-12 text-sm md:text-base font-black uppercase tracking-widest"
          >
            Create First Arena
          </button>
        </div>
      )}

      {/* Modal */}
      {showCreate && <CreateRoom onClose={() => setShowCreate(false)} />}
    </div>
  );
}
