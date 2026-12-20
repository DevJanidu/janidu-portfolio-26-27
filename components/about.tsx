import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { profile } from "@/lib/data";

const aboutTiles = [
  { href: "/about", title: `About ${profile.firstName}`, subtitle: "Bio & tech stack" },
  { href: "/web-development-kandy", title: "Kandy studio", subtitle: "Local website services" },
  { href: "/web-development-sri-lanka", title: "Sri Lanka", subtitle: "Nationwide delivery" },
  { href: "/insights", title: "Insights", subtitle: "Costs & hiring guides" },
];

export function About() {
  return (
    <section
      id="about"
      className="section-pad scroll-mt-16 border-t border-border bg-white"
    >
      <div className="container">
        <div className="max-w-3xl">
          <p className="section-label">About &middot; {profile.publicName}</p>
          <h2 className="type-h2 mt-2 text-foreground">
            Independent web &amp; software development in Kandy, Sri Lanka
          </h2>

          <div className="mt-5 flex items-center gap-3.5">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-border bg-accent p-2">
              <Image
                src="/logo-ribbon.png"
                alt={`${profile.publicName} studio emblem`}
                width={44}
                height={32}
                className="h-7 w-auto object-contain"
              />
            </div>
            <div>
              <p className="text-base font-bold text-foreground">{profile.name}</p>
              <p className="type-small text-slate-600">
                Founder &middot; {profile.location}
              </p>
            </div>
          </div>

          <p className="type-lead prose-width mt-4 text-slate-700">
            {profile.aboutParagraph}
          </p>

          <p className="type-body prose-width mt-4 border-l-2 border-primary/40 pl-4 text-slate-700">
            {profile.experienceLine}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
            {aboutTiles.map((tile) => (
              <Link
                key={tile.href}
                href={tile.href}
                className="group flex min-h-[56px] items-center justify-between rounded-2xl border border-border bg-[#FAF9F6] px-4 py-3 transition-all hover:border-primary/40 hover:bg-accent/60 active:scale-[0.98]"
              >
                <div>
                  <p className="text-sm font-bold text-foreground group-hover:text-primary">
                    {tile.title}
                  </p>
                  <p className="text-xs text-slate-600">{tile.subtitle}</p>
                </div>
                <ArrowRight
                  className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
