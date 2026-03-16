-- =============================================
-- IPL Mock Auction - Database Schema
-- Run this in Supabase SQL Editor
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- PROFILES TABLE (extends auth.users)
-- =============================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- AUCTION ROOMS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.auction_rooms (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  room_code TEXT UNIQUE NOT NULL,
  admin_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'waiting' CHECK (status IN ('waiting', 'active', 'paused', 'completed')),
  visibility TEXT DEFAULT 'public' CHECK (visibility IN ('public', 'private')),
  max_teams INT DEFAULT 10,
  purse_per_team BIGINT DEFAULT 10000000,
  current_player_index INT DEFAULT 0,
  timer_duration INT DEFAULT 10,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- TEAMS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.teams (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  room_id UUID REFERENCES public.auction_rooms(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  logo_url TEXT,
  primary_color TEXT DEFAULT '#f97316',
  secondary_color TEXT DEFAULT '#ffffff',
  remaining_purse BIGINT NOT NULL,
  initial_purse BIGINT NOT NULL,
  squad_limit INT DEFAULT 25,
  overseas_limit INT DEFAULT 8,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- PLAYERS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.players (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  photo_url TEXT,
  country TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('BAT', 'BOWL', 'AR', 'WK')),
  base_price INT DEFAULT 500,
  is_overseas BOOLEAN DEFAULT false,
  batting_style TEXT,
  bowling_style TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- AUCTION PLAYERS TABLE (players in a room)
-- =============================================
CREATE TABLE IF NOT EXISTS public.auction_players (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  room_id UUID REFERENCES public.auction_rooms(id) ON DELETE CASCADE NOT NULL,
  player_id UUID REFERENCES public.players(id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'up_for_bid', 'sold', 'unsold')),
  current_bid BIGINT,
  current_team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
  sold_price BIGINT,
  sold_team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
  lot_number INT NOT NULL,
  bid_start_time TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- BIDS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.bids (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  room_id UUID REFERENCES public.auction_rooms(id) ON DELETE CASCADE NOT NULL,
  auction_player_id UUID REFERENCES public.auction_players(id) ON DELETE CASCADE NOT NULL,
  team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE NOT NULL,
  amount BIGINT NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'won', 'outbid')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- TEAM PLAYERS TABLE (final squad)
-- =============================================
CREATE TABLE IF NOT EXISTS public.team_players (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE NOT NULL,
  player_id UUID REFERENCES public.players(id) ON DELETE CASCADE NOT NULL,
  room_id UUID REFERENCES public.auction_rooms(id) ON DELETE CASCADE NOT NULL,
  price_paid BIGINT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(team_id, player_id, room_id)
);

-- =============================================
-- ROOM MEMBERS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.room_members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  room_id UUID REFERENCES public.auction_rooms(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(room_id, user_id)
);

-- =============================================
-- AUCTION STATES TABLE (realtime auction state)
-- =============================================
CREATE TABLE IF NOT EXISTS public.auction_states (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  room_id UUID REFERENCES public.auction_rooms(id) ON DELETE CASCADE UNIQUE NOT NULL,
  current_player_id UUID REFERENCES public.auction_players(id) ON DELETE SET NULL,
  current_bid BIGINT DEFAULT 0,
  current_team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
  timer_end TIMESTAMPTZ,
  is_timer_running BOOLEAN DEFAULT false,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- INDEXES
-- =============================================
CREATE INDEX IF NOT EXISTS idx_auction_rooms_room_code ON public.auction_rooms(room_code);
CREATE INDEX IF NOT EXISTS idx_auction_rooms_admin ON public.auction_rooms(admin_id);
CREATE INDEX IF NOT EXISTS idx_auction_rooms_status ON public.auction_rooms(status);
CREATE INDEX IF NOT EXISTS idx_teams_room_id ON public.teams(room_id);
CREATE INDEX IF NOT EXISTS idx_auction_players_room_id ON public.auction_players(room_id);
CREATE INDEX IF NOT EXISTS idx_bids_room_id ON public.bids(room_id);
CREATE INDEX IF NOT EXISTS idx_team_players_team_id ON public.team_players(team_id);
CREATE INDEX IF NOT EXISTS idx_room_members_room_id ON public.room_members(room_id);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auction_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auction_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auction_states ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read all, update own
CREATE POLICY "profiles_select" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "profiles_insert" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Auction rooms: public
CREATE POLICY "rooms_select" ON public.auction_rooms FOR SELECT USING (true);
CREATE POLICY "rooms_insert" ON public.auction_rooms FOR INSERT WITH CHECK (auth.uid() = admin_id);
CREATE POLICY "rooms_update" ON public.auction_rooms FOR UPDATE USING (auth.uid() = admin_id);
CREATE POLICY "rooms_delete" ON public.auction_rooms FOR DELETE USING (auth.uid() = admin_id);

-- Teams: public read, admin manages
CREATE POLICY "teams_select" ON public.teams FOR SELECT USING (true);
CREATE POLICY "teams_insert" ON public.teams FOR INSERT WITH CHECK (true);
CREATE POLICY "teams_update" ON public.teams FOR UPDATE USING (true);

-- Players: public read
CREATE POLICY "players_select" ON public.players FOR SELECT USING (true);
CREATE POLICY "players_insert" ON public.players FOR INSERT WITH CHECK (true);

-- Auction players: public
CREATE POLICY "auction_players_select" ON public.auction_players FOR SELECT USING (true);
CREATE POLICY "auction_players_insert" ON public.auction_players FOR INSERT WITH CHECK (true);
CREATE POLICY "auction_players_update" ON public.auction_players FOR UPDATE USING (true);

-- Bids: authenticated users
CREATE POLICY "bids_select" ON public.bids FOR SELECT USING (true);
CREATE POLICY "bids_insert" ON public.bids FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "bids_update" ON public.bids FOR UPDATE USING (true);

-- Team players: public
CREATE POLICY "team_players_select" ON public.team_players FOR SELECT USING (true);
CREATE POLICY "team_players_insert" ON public.team_players FOR INSERT WITH CHECK (true);

-- Room members: authenticated
CREATE POLICY "room_members_select" ON public.room_members FOR SELECT USING (true);
CREATE POLICY "room_members_insert" ON public.room_members FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "room_members_update" ON public.room_members FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "room_members_delete" ON public.room_members FOR DELETE USING (auth.uid() = user_id);

-- Auction states: public
CREATE POLICY "auction_states_select" ON public.auction_states FOR SELECT USING (true);
CREATE POLICY "auction_states_insert" ON public.auction_states FOR INSERT WITH CHECK (true);
CREATE POLICY "auction_states_update" ON public.auction_states FOR UPDATE USING (true);

-- =============================================
-- FUNCTION: Auto-create profile on signup
-- =============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data->>'username',
      NEW.raw_user_meta_data->>'name',
      SPLIT_PART(NEW.email, '@', 1)
    ),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- FUNCTION: Update updated_at timestamp
-- =============================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER handle_auction_rooms_updated_at
  BEFORE UPDATE ON public.auction_rooms
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- =============================================
-- ENABLE REALTIME
-- =============================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.auction_states;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bids;
ALTER PUBLICATION supabase_realtime ADD TABLE public.auction_players;
ALTER PUBLICATION supabase_realtime ADD TABLE public.teams;
ALTER PUBLICATION supabase_realtime ADD TABLE public.room_members;
ALTER PUBLICATION supabase_realtime ADD TABLE public.auction_rooms;
