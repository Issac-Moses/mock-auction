'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { X, Plus, Shield, Globe, Lock, Loader2, IndianRupee } from 'lucide-react';
import { IPL_TEAMS } from '@/lib/constants';
import toast from 'react-hot-toast';

export default function CreateRoom({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [purse, setPurse] = useState(10000000);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Please login to create a room');

      const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();

      // 1. Create the room
      const { data: room, error: roomError } = await supabase
        .from('auction_rooms')
        .insert({
          name,
          room_code: roomCode,
          admin_id: user.id,
          visibility,
          purse_per_team: purse,
          status: 'waiting'
        })
        .select()
        .single();

      if (roomError) throw roomError;

      // 2. Add default teams
      const teamsToInsert = IPL_TEAMS.map(team => ({
        room_id: room.id,
        name: team.name,
        short_name: team.shortName,
        logo_url: team.logo,
        primary_color: team.primaryColor,
        secondary_color: team.secondaryColor,
        remaining_purse: purse,
        initial_purse: purse,
      }));

      const { error: teamError } = await supabase.from('teams').insert(teamsToInsert);
      if (teamError) throw teamError;

      // 3. Create initial auction state
      const { error: stateError } = await supabase.from('auction_states').insert({
        room_id: room.id,
        is_timer_running: false
      });
      if (stateError) throw stateError;

      // 4. Join the creator to the room
      await supabase.from('room_members').insert({
        room_id: room.id,
        user_id: user.id
      });

      toast.success('Auction room created successfully!');
      router.push(`/rooms/${room.id}`);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#0a0a0f]/90 backdrop-blur-md animate-fade-in">
      <div className="glass-card w-full max-w-lg p-6 md:p-8 relative overflow-hidden max-h-[90vh] overflow-y-auto custom-scrollbar font-body">
        {/* Background Accents */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-orange-500/10 rounded-full blur-3xl"></div>
        
        <div className="flex items-center justify-between mb-6 md:mb-8 relative z-10">
          <h2 className="font-display text-2xl md:text-3xl font-black tracking-tight uppercase italic leading-none">CREATE <span className="text-orange-500">ROOM</span></h2>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors shrink-0">
            <X size={20} className="md:w-6 md:h-6" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="space-y-5 md:space-y-6 relative z-10">
          <div className="space-y-2">
            <label className="text-[10px] md:text-xs font-black text-white/30 uppercase tracking-[0.2em] ml-1">Room Name</label>
            <input
              type="text"
              placeholder="e.g. Weekend Warriors 2024"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field py-3.5 md:py-4 px-4 md:px-5"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] md:text-xs font-black text-white/30 uppercase tracking-[0.2em] ml-1">Visibility</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setVisibility('public')}
                  className={`flex-1 py-3 px-4 rounded-xl border flex items-center justify-center gap-2 transition-all font-bold text-xs uppercase tracking-widest ${
                    visibility === 'public' 
                    ? 'bg-orange-500/10 border-orange-500 text-orange-500' 
                    : 'bg-white/5 border-white/10 text-white/40'
                  }`}
                >
                  <Globe size={16} /> Public
                </button>
                <button
                  type="button"
                  onClick={() => setVisibility('private')}
                  className={`flex-1 py-3 px-4 rounded-xl border flex items-center justify-center gap-2 transition-all font-bold text-xs uppercase tracking-widest ${
                    visibility === 'private' 
                    ? 'bg-orange-500/10 border-orange-500 text-orange-500' 
                    : 'bg-white/5 border-white/10 text-white/40'
                  }`}
                >
                  <Lock size={16} /> Private
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] md:text-xs font-black text-white/30 uppercase tracking-[0.2em] ml-1">Purse / Team</label>
              <div className="relative">
                <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 w-4 h-4" />
                <select 
                  value={purse}
                  onChange={(e) => setPurse(Number(e.target.value))}
                  className="input-field pl-10 appearance-none py-3.5 md:py-4 text-sm font-bold"
                >
                   <option value={10000000}>10 Cr</option>
                  <option value={50000000}>50 Cr</option>
                  <option value={80000000}>80 Cr</option>
                  <option value={100000000}>100 Cr</option>
                  <option value={120000000}>120 Cr</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex items-start gap-3">
            <Shield className="text-blue-400 w-5 h-5 shrink-0 mt-0.5" />
            <p className="text-[10px] md:text-xs text-white/60 leading-relaxed font-medium">
              New rooms are initialized with 10 default IPL teams. You can manage team assignments in the room lobby.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-4 text-base md:text-lg flex items-center justify-center gap-3 shadow-orange-500/40"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Plus />}
            <span className="font-black uppercase tracking-tighter">Initialize Arena</span>
          </button>
        </form>
      </div>
    </div>
  );
}
