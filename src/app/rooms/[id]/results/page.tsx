import AuctionResults from '@/components/auction/AuctionResults';

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
       <AuctionResults roomId={id} />
    </div>
  );
}
