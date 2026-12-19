import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { profile } from "@/lib/data";

export function About() {
  return (
    <section
      id="about"
      className="scroll-mt-20 border-t border-border py-20 sm:py-24"
    >
      <div className="container">
        <div className="max-w-3xl">
          <p className="section-label">About · {profile.publicName}</p>
          <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Independent web &amp; software development in Kandy, Sri Lanka
          </h2>

          <p className="mt-5 text-body text-foreground/90 sm:text-body-lg">
            {profile.aboutParagraph}
          </p>

          <p className="mt-4 border-l-2 border-primary/40 pl-4 text-[16px] leading-relaxed text-muted-foreground">
            {profile.experienceLine}
          </p>

          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-primary">
            <Link href="/about" className="inline-flex items-center gap-1 hover:underline">
              About {profile.firstName} &amp; tech stack <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Link href="/web-development-kandy" className="inline-flex items-center gap-1 hover:underline">
              Web development in Kandy <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Link href="/web-development-sri-lanka" className="inline-flex items-center gap-1 hover:underline">
              Sri Lanka nationwide services <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Link href="/insights" className="inline-flex items-center gap-1 hover:underline">
              Guides &amp; pricing insights <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
