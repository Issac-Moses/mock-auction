import AuctionArena from '@/components/auction/AuctionArena';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function RoomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth');
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#0a0a0f]">
       <AuctionArena roomId={id} />
    </div>
  );
}
