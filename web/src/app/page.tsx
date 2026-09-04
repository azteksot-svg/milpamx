import { Intro } from "@/components/intro";
import { Nav } from "@/components/nav";
import { Hero } from "@/components/hero";
import { TrustBar } from "@/components/trust-bar";
import { Features } from "@/components/features";
import { Comparison } from "@/components/comparison";
import { RewardsMarquee } from "@/components/rewards-marquee";
import { HowItWorks } from "@/components/how-it-works";
import { CetesSimulator } from "@/components/cetes/simulator";
import { Referrals } from "@/components/referrals";
import { FoundingProgress } from "@/components/founding-progress";
import { Testimonials } from "@/components/testimonials";
import { Education } from "@/components/education";
import { FoundingOffer } from "@/components/founding-offer";
import { CtaDownload } from "@/components/cta-download";
import { Footer } from "@/components/footer";

export default function Home() {
  return (
    <>
      <Intro />
      <Nav />
      <main className="flex-1">
        <Hero />
        <TrustBar />
        <Features />
        <Comparison />
        <RewardsMarquee />
        <HowItWorks />
        <CetesSimulator />
        <Referrals />
        <FoundingProgress />
        <Testimonials />
        <Education />
        <FoundingOffer />
        <CtaDownload />
      </main>
      <Footer />
    </>
  );
}
