export type UserRole = 'BAT' | 'BOWL' | 'AR' | 'WK'
export type AuctionStatus = 'waiting' | 'active' | 'paused' | 'completed'
export type RoomVisibility = 'public' | 'private'
export type PlayerStatus = 'pending' | 'up_for_bid' | 'sold' | 'unsold'
export type BidStatus = 'active' | 'won' | 'outbid'

export interface User {
  id: string
  email: string
  username: string
  avatar_url?: string
  created_at: string
}

export interface AuctionRoom {
  id: string
  name: string
  room_code: string
  admin_id: string
  status: AuctionStatus
  visibility: RoomVisibility
  max_teams: number
  purse_per_team: number
  created_at: string
  updated_at: string
}

export interface Team {
  id: string
  room_id: string
  user_id?: string
  name: string
  short_name: string
  logo_url: string
  primary_color: string
  secondary_color: string
  remaining_purse: number
  initial_purse: number
  squad_limit: number
  overseas_limit: number
  created_at: string
}

export interface Player {
  id: string
  name: string
  photo_url?: string
  country: string
  role: UserRole
  base_price: number
  is_overseas: boolean
  batting_style?: string
  bowling_style?: string
  created_at: string
}

export interface AuctionPlayer {
  id: string
  room_id: string
  player_id: string
  status: PlayerStatus
  current_bid?: number
  current_team_id?: string
  sold_price?: number
  sold_team_id?: string
  lot_number: number
  player?: Player
  sold_team?: Team
}

export interface Bid {
  id: string
  room_id: string
  auction_player_id: string
  team_id: string
  amount: number
  status: BidStatus
  created_at: string
  team?: Team
}

export interface TeamPlayer {
  id: string
  team_id: string
  player_id: string
  room_id: string
  price_paid: number
  created_at: string
  player?: Player
  team?: Team
}

export interface AuctionState {
  currentPlayer?: AuctionPlayer
  currentBid?: number
  currentBidTeam?: Team
  timeLeft: number
  isActive: boolean
}

export interface RoomMember {
  id: string
  room_id: string
  user_id: string
  team_id?: string
  joined_at: string
  user?: User
  team?: Team
}
