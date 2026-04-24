import Link from "next/link";
import { getClubs, getRumours } from "@/lib/data";
import { RumourCard } from "@/components/rumour-card";
import { SponsorSlot } from "@/components/sponsor-slot";
import { ClubLogo } from "@/components/logo";

export default async function HomePage() {
  const [clubs, rumours] = await Promise.all([getClubs(), getRumours(20)]);

  return (
    <main className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[1fr_340px]">
      <section className="space-y-6">
        <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#101217]">
          <div className="bg-gradient-to-br from-emerald-500 via-sky-500 to-violet-600 p-[1px]">
            <div className="rounded-2xl bg-white/95 p-6 backdrop-blur dark:bg-[#101217]/95">
              <span className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[10px] font-light uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-400">Live platform</span>
              <h1 className="mt-4 font-display text-4xl font-light tracking-[-0.06em] md:text-6xl">Transfer intelligence</h1>
              <p className="mt-4 max-w-xl text-sm font-light leading-6 text-zinc-500">Snelste transferfeed per club met slimme ranking, kleur per club en discussie per gerucht.</p>
              <div className="mt-5 flex gap-2">
                <a href="#feed" className="rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 px-5 py-3 text-xs font-light uppercase tracking-[0.16em] text-white shadow-sm">Live feed</a>
                <a href="#clubs" className="rounded-xl border border-zinc-200 px-5 py-3 text-xs font-light uppercase tracking-[0.16em] dark:border-white/10">Kies club</a>
              </div>
            </div>
          </div>
        </section>

        <section id="clubs" className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#101217]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs font-light uppercase tracking-[0.2em] text-zinc-500">Clubs</h2>
            <span className="text-xs font-light text-emerald-600 dark:text-emerald-400">Eredivisie + KKD zonder Jong</span>
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-4">
            {clubs.map((club: any) => (
              <Link key={club.id} href={`/clubs/${club.slug}`} className="rounded-xl border border-zinc-200 bg-gradient-to-br p-[1px] text-left transition hover:-translate-y-0.5 dark:border-white/10" style={{ backgroundImage: `linear-gradient(135deg, ${club.accent_from}, ${club.accent_to})` }}>
                <div className="flex items-center gap-3 rounded-xl bg-white/90 p-3 dark:bg-[#101217]/90">
                  <ClubLogo club={club} />
                  <div>
                    <p className="text-sm font-light">{club.short_name}</p>
                    <p className="text-[11px] font-light text-zinc-500">{club.name}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section id="feed">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="font-display text-2xl font-light tracking-[-0.04em]">Live feed</h2>
              <p className="text-sm font-light text-zinc-500">Nieuwheid + stemmen + discussie.</p>
            </div>
            <div className="flex rounded-xl border border-zinc-200 p-1 text-xs font-light dark:border-white/10">
              <button className="rounded-lg bg-gradient-to-r from-emerald-500 to-sky-500 px-3 py-2 text-white">Alles</button>
              <button className="px-3 py-2 text-zinc-500">Mijn clubs</button>
            </div>
          </div>
          <div className="space-y-3">
            {rumours.map((rumour: any) => <RumourCard key={rumour.id} rumour={rumour} />)}
            <SponsorSlot title="Native sponsor card" />
          </div>
        </section>
      </section>

      <aside className="space-y-5">
        <SponsorSlot title="Premium sponsorblok" tall />
        <section className="rounded-2xl border border-zinc-200 bg-gradient-to-br from-white via-emerald-50/50 to-sky-50/70 p-5 shadow-sm dark:border-white/10 dark:from-[#101217] dark:via-emerald-400/[0.05] dark:to-sky-400/[0.04]">
          <h3 className="mb-4 text-xs font-light uppercase tracking-[0.2em] text-zinc-500">Trending discussies</h3>
          {rumours.slice(0, 5).map((rumour: any, index: number) => (
            <Link key={rumour.id} href={`/rumours/${rumour.id}`} className="flex w-full items-center gap-3 border-b border-zinc-100 py-3 text-left last:border-b-0 dark:border-white/10">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-emerald-500 to-sky-500 text-xs font-light text-white">{index + 1}</span>
              <div>
                <p className="text-sm font-light">{rumour.player_name}</p>
                <p className="text-xs font-light text-zinc-500">{rumour.comments_count ?? 0} reacties · {rumour.likes ?? 0} votes</p>
              </div>
            </Link>
          ))}
        </section>
      </aside>
    </main>
  );
}
