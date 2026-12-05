import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import HeroSection from '../components/landing/HeroSection';
import HowItWorks from '../components/landing/HowItWorks';
import CTASection from '../components/landing/CTASection';
import Footer from '../components/Footer';

export default function LandingPage() {
  const { hash } = useLocation();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    }
  }, [hash, prefersReducedMotion]);

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      <main id="top" className="flex-1">
        <HeroSection />
        <HowItWorks />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
