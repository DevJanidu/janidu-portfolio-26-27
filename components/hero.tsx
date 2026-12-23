import Image from "next/image";
import { heroContent, profile } from "@/lib/data";

export function Hero({
  hasLiveShowcase = false,
  projectCount = 9,
  categoryCount = 6,
}: {
  hasLiveShowcase?: boolean;
  projectCount?: number;
  categoryCount?: number;
}) {
  const portfolioHref = hasLiveShowcase ? "#live-showcase" : "#work";

  return (
    <section
      id="top"
      className="bg-background px-4 pb-6 pt-3 sm:px-6 md:p-0"
    >
      <div
        id="hero-snow-host"
        className="relative mx-auto flex min-h-[min(600px,calc(100svh-80px))] max-w-[1200px] flex-col justify-center overflow-hidden rounded-2xl px-5 py-8 text-left shadow-frame sm:px-10 sm:py-14 md:min-h-[100svh] md:max-w-none md:w-full md:items-center md:rounded-none md:px-10 md:pt-28 md:pb-16 md:text-center md:shadow-none lg:px-12"
        style={{
          background:
            "linear-gradient(160deg, #071535 0%, #0E2B63 32%, #1C55B5 64%, #56AED8 87%, #B8E4DF 100%)",
        }}
      >
        <div className="relative z-[2] mx-auto flex w-full max-w-[1160px] flex-col items-start md:items-center">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 backdrop-blur-sm md:gap-3 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
            <Image
              src="/logo-ribbon.png"
              alt={`${profile.publicName} logo`}
              width={64}
              height={46}
              priority
              className="h-6 w-auto object-contain drop-shadow-[0_6px_18px_rgba(3,12,38,0.45)] md:h-11"
            />
            <span className="text-sm font-semibold tracking-tight text-white md:text-xl">
              {profile.publicName}
            </span>
          </div>

          <h1 className="type-display mt-4 max-w-4xl text-white md:mt-5">
            {heroContent.headline}
          </h1>

          <p className="mt-3 inline-flex items-center rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-semibold tracking-tight text-[#E0F2FE] backdrop-blur-sm md:mt-4 md:text-base">
            {heroContent.availability}
          </p>

          <p className="type-lead prose-width mt-4 text-white/95 md:hidden">
            Custom websites, booking systems, and business software for Sri Lankan and international clients.
          </p>
          <p className="type-lead prose-width mt-4 hidden text-white/95 md:block">
            {heroContent.subheadline}
          </p>

          <div className="mt-6 flex w-full flex-col gap-3 sm:max-w-md sm:flex-row md:mt-8 md:max-w-none md:justify-center">
            <a
              href="#contact"
              className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-white px-7 text-base font-semibold text-foreground shadow-sm transition-transform hover:bg-white/95 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C55B5] sm:w-auto"
            >
              Start a project
            </a>
            <a
              href={portfolioHref}
              className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-white/80 bg-white/10 px-7 text-base font-semibold text-white transition-transform hover:bg-white/20 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C55B5] sm:w-auto"
            >
              View portfolio
            </a>
          </div>

          <p className="type-small mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-white/90 md:justify-center">
            <span>{projectCount} live projects</span>
            <span aria-hidden="true">&middot;</span>
            <span>{categoryCount} industries</span>
            <span aria-hidden="true">&middot;</span>
            <span>Based in Sri Lanka</span>
          </p>
        </div>
      </div>
    </section>
  );
}
