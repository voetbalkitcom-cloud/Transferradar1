import { redirect } from "next/navigation";
import { getClubs, getCurrentProfile } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { RumourForm } from "@/components/rumour-form";
import { Badge } from "@/components/badge";
import { SponsorSlot } from "@/components/sponsor-slot";

async function assignManager(formData: FormData) {
  "use server";
  const supabase = createClient();

  const email = String(formData.get("email"));
  const clubId = String(formData.get("club_id"));

  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", email)
    .single();

  if (profile) {
    await supabase.from("club_managers").upsert({ user_id: profile.id, club_id: clubId });
    await supabase.from("profiles").update({ role: "club_manager" }).eq("id", profile.id);
  }

  redirect("/admin");
}

export default async function AdminPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "admin") redirect("/dashboard/club");

  const supabase = createClient();
  const [clubs, managersRes, rumoursRes] = await Promise.all([
    getClubs(),
    supabase.from("club_managers").select("*, club:clubs(name), profile:profiles(email, display_name)").limit(50),
    supabase.from("rumours_with_counts").select("*").limit(20)
  ]);

  const managers = managersRes.data ?? [];
  const rumours = rumoursRes.data ?? [];

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <Badge tone="warn">Super admin</Badge>
      <h1 className="mt-3 font-display text-4xl font-light tracking-[-0.05em]">Admin panel</h1>
      <p className="mt-2 text-sm font-light text-zinc-500">Volledige controle over clubs, users, clubbeheerders, geruchten en sponsorplekken.</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat value={clubs.length} label="Clubs" tone="emerald" />
        <Stat value={managers.length} label="Clubbeheerders" tone="sky" />
        <Stat value={rumours.length} label="Geruchten" tone="violet" />
        <Stat value="3" label="Sponsor slots" tone="amber" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <section className="space-y-6">
          <RumourForm clubs={clubs as any} />

          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#101217]">
            <h2 className="font-display text-xl font-light tracking-[-0.04em]">Recente geruchten</h2>
            <div className="mt-4 overflow-hidden rounded-xl border border-zinc-100 dark:border-white/10">
              {rumours.map((r: any) => (
                <div key={r.id} className="grid gap-4 border-b border-zinc-100 p-4 last:border-b-0 dark:border-white/10 md:grid-cols-[1.4fr_1fr_120px]">
                  <div>
                    <p className="font-light">{r.player_name}</p>
                    <p className="text-xs font-light text-zinc-500">{r.club_name} → {r.to_club_text}</p>
                  </div>
                  <p className="text-sm font-light text-zinc-500">{r.status}</p>
                  <p className="text-sm font-light text-zinc-500">{r.comments_count ?? 0} reacties</p>
                </div>
              ))}
            </div>
          </section>
        </section>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#101217]">
            <h2 className="font-display text-xl font-light tracking-[-0.04em]">Clubbeheerder toevoegen</h2>
            <form action={assignManager} className="mt-4 space-y-3">
              <input name="email" type="email" required placeholder="Email van user" className="w-full rounded-xl border border-zinc-200 bg-transparent p-3 text-sm dark:border-white/10" />
              <select name="club_id" required className="w-full rounded-xl border border-zinc-200 bg-transparent p-3 text-sm dark:border-white/10">
                {clubs.map((club: any) => <option key={club.id} value={club.id}>{club.name}</option>)}
              </select>
              <button className="rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 px-5 py-3 text-xs font-light uppercase tracking-[0.16em] text-white">Toewijzen</button>
            </form>
          </section>

          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#101217]">
            <h2 className="font-display text-xl font-light tracking-[-0.04em]">Actieve clubbeheerders</h2>
            <div className="mt-4 space-y-2">
              {managers.map((m: any) => (
                <div key={`${m.user_id}-${m.club_id}`} className="rounded-xl border border-zinc-200 p-3 text-sm font-light dark:border-white/10">
                  {m.profile?.email} · {m.club?.name}
                </div>
              ))}
            </div>
          </section>

          <SponsorSlot title="Sponsor inventory" />
          <SponsorSlot title="Club sponsor beheer" />
          <SponsorSlot title="Featured gerucht slot" />
        </aside>
      </div>
    </main>
  );
}

function Stat({ value, label, tone = "emerald" }: { value: any; label: string; tone?: "emerald" | "sky" | "violet" | "amber" }) {
  const tones = {
    emerald: "from-emerald-500/15 to-emerald-500/5 text-emerald-600 dark:text-emerald-400",
    sky: "from-sky-500/15 to-sky-500/5 text-sky-600 dark:text-sky-400",
    violet: "from-violet-500/15 to-violet-500/5 text-violet-600 dark:text-violet-400",
    amber: "from-amber-500/15 to-amber-500/5 text-amber-600 dark:text-amber-400"
  };

  return (
    <div className={`rounded-2xl border border-zinc-200 bg-gradient-to-br ${tones[tone]} p-4 dark:border-white/10`}>
      <p className="text-3xl font-light tracking-[-0.05em]">{value}</p>
      <p className="mt-1 text-xs font-light text-zinc-500 dark:text-zinc-400">{label}</p>
    </div>
  );
}
