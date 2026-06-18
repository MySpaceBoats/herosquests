export type UserRole = "admin" | "adventurer";
export type MissionStatus = "available" | "closed" | "completed";
export type ApplicationStatus = "pending" | "approved" | "completed" | "rejected";
export type PaymentStatus = "pending" | "paid";

export interface HQUser {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  phone?: string;
  avatar: string;
  role: UserRole;
  points: number;
  created_at: string;
}

export interface HQMission {
  id: string;
  title: string;
  description?: string;
  reward_points: number;
  date?: string;
  address?: string;
  image?: string;
  emoji: string;
  max_participants: number;
  status: MissionStatus;
  created_at: string;
}

export interface HQMissionApplication {
  id: string;
  mission_id: string;
  user_id?: string;
  applicant_firstname: string;
  applicant_lastname: string;
  applicant_email: string;
  applicant_phone?: string;
  comment?: string;
  status: ApplicationStatus;
  points_awarded?: number;
  accepted_at: string;
  completed_at?: string;
  // joined
  mission?: HQMission;
  user?: HQUser;
}

export interface HQPointMarket {
  id: string;
  date: string;
  point_value: number;
  mood: number;
  weather: number;
  energy: number;
  bonus: number;
  created_at: string;
}

export interface HQPayment {
  id: string;
  user_id?: string;
  user_name?: string;
  points: number;
  amount: number;
  status: PaymentStatus;
  paid_at?: string;
  created_at: string;
  user?: HQUser;
}

export interface HQSettings {
  key: string;
  value: string;
  updated_at: string;
}

export interface PointMarketSummary {
  current: HQPointMarket;
  previous?: HQPointMarket;
  variation?: number;
  variationPct?: number;
}

export interface AdventurerLevel {
  level: number;
  title: string;
  emoji: string;
  minPoints: number;
  maxPoints?: number;
  color: string;
}
