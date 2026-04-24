export type Role = "user" | "club_manager" | "admin";

export type Club = {
  id: string;
  name: string;
  slug: string;
  short_name: string;
  league: "eredivisie" | "kkd";
  logo_text: string;
  primary_color: string;
  accent_from: string;
  accent_to: string;
};

export type Rumour = {
  id: string;
  player_name: string;
  from_club_name: string | null;
  to_club_text: string;
  status: "rumour" | "almost_done" | "confirmed" | "failed" | "extended";
  reliability: "low" | "medium" | "high";
  reliability_score: number;
  source_name: string;
  source_url: string | null;
  summary: string;
  body: string | null;
  image_url: string | null;
  highlighted: boolean;
  created_at: string;
  club: Club;
  likes?: number;
  dislikes?: number;
  comments_count?: number;
};
