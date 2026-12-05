import { useEffect } from 'react';
import HowItWorksHero from '../components/howitworks/HowItWorksHero';
import WalkthroughSection from '../components/howitworks/WalkthroughSection';
import BehindTheAnswer from '../components/howitworks/BehindTheAnswer';
import FaqSection from '../components/howitworks/FaqSection';
import HowItWorksCTA from '../components/howitworks/HowItWorksCTA';
import Footer from '../components/Footer';

export default function HowItWorksPage() {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      {/* Subtle SVG grain texture (desktop/tablet only for crisp mobile scrolling) */}
      <svg
        className="pointer-events-none hidden md:block fixed inset-0 z-30 w-full h-full opacity-[0.025]"
        aria-hidden="true"
      >
        <filter id="hiw-editorial-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#hiw-editorial-grain)" />
      </svg>

      <main id="top" className="flex-1">
        <HowItWorksHero />
        <WalkthroughSection />
        <BehindTheAnswer />
        <FaqSection />
        <HowItWorksCTA />
      </main>
      <Footer />
    </div>
  );
}
