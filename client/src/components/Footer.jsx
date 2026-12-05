import { Link, useLocation } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import BrandMark from './BrandMark';

export default function Footer() {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  const isHowItWorks = location.pathname === '/how-it-works';

  const handleBackToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <footer className="border-t border-outline-variant bg-surface">
      <div className="container-editorial px-5 md:px-6 py-10 md:py-12 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Left: Logo, wordmark, tagline */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <BrandMark className="w-5 h-5 text-accent shrink-0" />
              <span className="font-title text-[16px] font-medium text-on-surface">
                Second Brain
              </span>
            </div>
            <p className="font-body text-[13px] text-on-surface-variant">
              An AI study assistant for your own material.
            </p>
          </div>

          {/* Right: Navigation links */}
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-6">
            <Link
              to="/chat"
              className="inline-flex items-center min-h-[44px] font-label text-[14px] font-medium text-on-surface-variant hover:text-on-surface transition-colors duration-150"
            >
              Chatbot
            </Link>
            <Link
              to="/library"
              className="inline-flex items-center min-h-[44px] font-label text-[14px] font-medium text-on-surface-variant hover:text-on-surface transition-colors duration-150"
            >
              My Library
            </Link>
            <Link
              to="/how-it-works"
              className={`inline-flex items-center min-h-[44px] font-label text-[14px] font-medium transition-colors duration-150 ${
                isHowItWorks ? 'text-accent' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              How it works
            </Link>
          </nav>
        </div>

        {/* Bottom Row */}
        <div className="border-t border-outline-variant pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
            <span className="font-body text-[13px] text-on-surface-variant">
              © 2026 Second Brain
            </span>
            <span className="font-body text-[13px] text-on-surface-variant">
              AI can make mistakes. Check the source.
            </span>
          </div>

          <button
            type="button"
            onClick={handleBackToTop}
            className="inline-flex items-center gap-1.5 min-h-[44px] font-label text-[12px] font-medium text-on-surface-variant hover:text-on-surface transition-colors duration-150 self-start sm:self-auto cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
