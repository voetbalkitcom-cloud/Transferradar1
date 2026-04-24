import { createClient } from "@/lib/supabase/server";

export async function getCurrentProfile() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return data;
}

export async function getClubs() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("clubs")
    .select("*")
    .eq("active", true)
    .order("league", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function getRumours(limit = 30) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("rumours_with_counts")
    .select("*")
    .order("smart_score", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data ?? [];
}

export async function getClubBySlug(slug: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("clubs")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error) throw error;
  return data;
}

export async function getRumoursForClub(clubId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("rumours_with_counts")
    .select("*")
    .eq("club_id", clubId)
    .order("smart_score", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getRumour(id: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("rumours_with_counts")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}

export async function getComments(rumourId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("comments")
    .select("*, profile:profiles(display_name, email)")
    .eq("rumour_id", rumourId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getManagedClubs(userId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("club_managers")
    .select("club:clubs(*)")
    .eq("user_id", userId);

  if (error) throw error;
  return (data ?? []).map((row: any) => row.club);
}
