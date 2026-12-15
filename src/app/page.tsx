import { Capabilities } from "@/components/sections/capabilities";
import { Engagements } from "@/components/sections/engagements";
import { Hero } from "@/components/sections/hero";
import { Scoping } from "@/components/sections/scoping";
import { SiteFooter } from "@/components/sections/site-footer";
import { SiteHeader } from "@/components/sections/site-header";
import { SocialProof } from "@/components/sections/social-proof";
import { Testimonials } from "@/components/sections/testimonials";

export default function HomePage() {
  return (
    <div className="starfield-bg flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded bg-primary px-4 py-2 font-label text-label-md text-on-primary focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Hero />
        <SocialProof />
        <Capabilities />
        <Testimonials />
        <Engagements />
        <Scoping />
      </main>
      <SiteFooter />
    </div>
  );
}
