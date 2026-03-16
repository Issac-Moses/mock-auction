const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const roles = ['BAT', 'BOWL', 'AR', 'WK'];
const countries = ['India', 'Australia', 'England', 'South Africa', 'West Indies', 'New Zealand', 'Afghanistan', 'Sri Lanka', 'Bangladesh'];
const basePrices = [500, 1000, 1500, 2000];

async function seedPlayers() {
  console.log('Generating 500 players...');
  const players = [];

  for (let i = 1; i <= 500; i++) {
    const isOverseas = Math.random() > 0.6;
    const country = isOverseas 
      ? countries[Math.floor(Math.random() * (countries.length - 1)) + 1] 
      : 'India';
    
    players.push({
      name: `Player ${i}`,
      role: roles[Math.floor(Math.random() * roles.length)],
      country: country,
      base_price: basePrices[Math.floor(Math.random() * basePrices.length)],
      is_overseas: isOverseas,
      photo_url: null,
    });
  }

  // Insert in batches of 100 to avoid limits
  for (let i = 0; i < players.length; i += 100) {
    const batch = players.slice(i, i + 100);
    const { error } = await supabase.from('players').insert(batch);
    if (error) {
      console.error(`Error inserting batch ${i/100 + 1}:`, error);
    } else {
      console.log(`Inserted batch ${i/100 + 1}/5`);
    }
  }

  console.log('Seeding completed!');
}

seedPlayers();
