import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Drawer, Menu, Portal } from '@chakra-ui/react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  LogOut,
  Menu as MenuIcon,
  MessageSquare,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandMark from './BrandMark';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const [isScrolled, setIsScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 12;
    if (next !== isScrolled) setIsScrolled(next);
  });

  const isChatActive = location.pathname.startsWith('/chat') || location.pathname === '/upload';
  const isLibraryActive = location.pathname === '/library';
  const isAuthActive = location.pathname === '/login' || location.pathname === '/register';
  const isHowItWorksActive =
    location.pathname === '/how-it-works' ||
    (location.pathname === '/' && location.hash === '#how-it-works');

  const handleLogout = () => {
    setDrawerOpen(false);
    logout();
    navigate('/');
  };

  const userInitial = (user?.name || user?.email || 'U').trim().charAt(0).toUpperCase();

  return (
    <header
      className={`sticky top-0 z-40 h-[72px] border-b transition-[background-color,border-color,box-shadow] duration-150 backdrop-blur-md ${
        isScrolled
          ? 'border-outline bg-surface/95 shadow-[0_12px_32px_-16px_rgba(0,0,0,0.45)]'
          : 'border-outline-variant bg-surface/80'
      }`}
    >
      <div className="container-editorial h-full px-5 md:px-6 flex items-center justify-between gap-4">
        {/* Left: Brand Logo + Wordmark */}
        <Link
          to="/"
          onClick={() => {
            if (location.pathname === '/') {
              window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
            }
          }}
          className="inline-flex items-center gap-3 min-h-[44px] text-on-surface rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          aria-label="Second Brain home"
        >
          <BrandMark className="w-[30px] h-[30px] text-accent shrink-0" />
          <span className="font-title text-[20px] sm:text-[21px] leading-none font-semibold tracking-[-0.02em] text-on-surface whitespace-nowrap">
            Second Brain
          </span>
        </Link>

        {/* Centre Navigation (Desktop) */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
          <Link
            to="/chat"
            className={`relative inline-flex items-center min-h-[44px] px-1 font-label text-[14px] font-medium transition-colors duration-150 ${
              isChatActive ? 'text-on-surface' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span>Chatbot</span>
            {isChatActive && (
              <motion.span
                layoutId="navbar-active-indicator"
                transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                className="absolute inset-x-1 bottom-2 h-[1.5px] bg-accent rounded-full"
              />
            )}
          </Link>

          <Link
            to="/library"
            className={`relative inline-flex items-center min-h-[44px] px-1 font-label text-[14px] font-medium transition-colors duration-150 ${
              isLibraryActive ? 'text-on-surface' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span>My Library</span>
            {isLibraryActive && (
              <motion.span
                layoutId="navbar-active-indicator"
                transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                className="absolute inset-x-1 bottom-2 h-[1.5px] bg-accent rounded-full"
              />
            )}
          </Link>

          <Link
            to="/how-it-works"
            className={`relative inline-flex items-center min-h-[44px] px-1 font-label text-[14px] font-medium transition-colors duration-150 ${
              isHowItWorksActive ? 'text-on-surface' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span>How it works</span>
            {isHowItWorksActive && (
              <motion.span
                layoutId="navbar-active-indicator"
                transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                className="absolute inset-x-1 bottom-2 h-[1.5px] bg-accent rounded-full"
              />
            )}
          </Link>
        </nav>

        {/* Right Actions (Desktop) */}
        <div className="hidden md:flex items-center gap-2.5">
          {/* Signed-in Profile Menu OR Sign in Link */}
          {user ? (
            <Menu.Root positioning={{ placement: 'bottom-end', gutter: 8 }}>
              <Menu.Trigger asChild>
                <button
                  type="button"
                  aria-label="Account menu"
                  className="inline-flex items-center gap-2 min-h-[44px] px-2.5 rounded-[8px] border border-outline bg-surface-container-low text-on-surface text-[13px] font-medium hover:bg-surface-container transition-colors duration-150 cursor-pointer"
                >
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-accent-container text-on-accent-container text-[12px] font-semibold">
                    {userInitial}
                  </span>
                  <span className="max-w-[110px] truncate">{user.name || 'Account'}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-on-surface-variant" />
                </button>
              </Menu.Trigger>
              <Portal>
                <Menu.Positioner className="z-50">
                  <Menu.Content
                    asChild
                    className="min-w-[216px] rounded-[12px] border border-outline bg-surface-container p-1.5 shadow-2xl outline-none"
                  >
                    <motion.div
                      initial={{ opacity: 0, y: -4, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.98 }}
                      transition={{ duration: 0.15, ease: [0.2, 0, 0, 1] }}
                    >
                      <div className="px-3 py-2 border-b border-outline-variant mb-1">
                        <p className="text-[13px] font-medium text-on-surface truncate">
                          {user.name || 'Signed in'}
                        </p>
                        <p className="text-[12px] text-on-surface-variant truncate">{user.email}</p>
                      </div>
                      <Menu.Item
                        value="chat"
                        onClick={() => navigate('/chat')}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-[13px] text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface cursor-pointer outline-none"
                      >
                        <MessageSquare className="w-4 h-4 text-accent" />
                        <span>Chatbot</span>
                      </Menu.Item>
                      <Menu.Item
                        value="library"
                        onClick={() => navigate('/library')}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-[13px] text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface cursor-pointer outline-none"
                      >
                        <BookOpen className="w-4 h-4 text-accent" />
                        <span>My Library</span>
                      </Menu.Item>
                      <Menu.Separator className="my-1 border-t border-outline-variant" />
                      <Menu.Item
                        value="logout"
                        onClick={handleLogout}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-[13px] text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface cursor-pointer outline-none"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign out</span>
                      </Menu.Item>
                    </motion.div>
                  </Menu.Content>
                </Menu.Positioner>
              </Portal>
            </Menu.Root>
          ) : (
            <Link
              to="/login"
              className={`inline-flex items-center min-h-[44px] px-3 font-label text-[14px] font-medium transition-colors duration-150 rounded-[8px] ${
                isAuthActive ? 'text-on-surface' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Sign in
            </Link>
          )}

          {/* Primary CTA: Open Chatbot */}
          <motion.div
            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            transition={{ duration: 0.15 }}
          >
            <Link
              to="/chat"
              className="group inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-[8px] bg-primary text-on-primary font-label text-[14px] font-medium transition-colors duration-150 hover:bg-on-accent-container hover:text-on-accent whitespace-nowrap"
            >
              <span>Open Chatbot</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        </div>

        {/* Mobile Menu Trigger (44px touch target) */}
        <div className="flex md:hidden items-center gap-2">
          <Drawer.Root
            open={drawerOpen}
            onOpenChange={(details) => setDrawerOpen(details.open)}
            placement="end"
          >
            <Drawer.Trigger asChild>
              <button
                type="button"
                aria-label="Open navigation menu"
                aria-expanded={drawerOpen}
                className="inline-flex items-center justify-center w-11 h-11 rounded-[8px] border border-outline bg-surface-container-low text-on-surface transition-colors duration-150 hover:bg-surface-container cursor-pointer"
              >
                <MenuIcon className="w-5 h-5" />
              </button>
            </Drawer.Trigger>
            <Portal>
              <Drawer.Backdrop className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-sm md:hidden" />
              <Drawer.Positioner className="fixed inset-0 z-50 flex justify-end md:hidden">
                <Drawer.Content className="w-72 max-w-[88vw] h-full bg-surface-container-low border-l border-outline p-6 flex flex-col justify-between shadow-2xl outline-none">
                  <div className="flex flex-col gap-6">
                    <Drawer.Header className="flex items-center justify-between border-b border-outline-variant pb-4 p-0">
                      <Drawer.Title className="inline-flex items-center gap-2.5 font-title text-[16px] font-semibold text-on-surface">
                        <BrandMark className="w-5 h-5 text-accent" />
                        <span>Second Brain</span>
                      </Drawer.Title>
                      <Drawer.CloseTrigger asChild>
                        <button
                          type="button"
                          aria-label="Close navigation menu"
                          className="inline-flex items-center justify-center w-11 h-11 rounded-[8px] border border-outline text-on-surface-variant hover:text-on-surface cursor-pointer"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </Drawer.CloseTrigger>
                    </Drawer.Header>

                    <Drawer.Body className="flex flex-col gap-1 p-0">
                      <Link
                        to="/chat"
                        onClick={() => setDrawerOpen(false)}
                        className={`min-h-[44px] flex items-center px-3 rounded-[8px] font-label text-[14px] font-medium transition-colors ${
                          isChatActive
                            ? 'bg-surface-container text-accent'
                            : 'text-on-surface hover:bg-surface-container'
                        }`}
                      >
                        Chatbot
                      </Link>
                      <Link
                        to="/library"
                        onClick={() => setDrawerOpen(false)}
                        className={`min-h-[44px] flex items-center px-3 rounded-[8px] font-label text-[14px] font-medium transition-colors ${
                          isLibraryActive
                            ? 'bg-surface-container text-accent'
                            : 'text-on-surface hover:bg-surface-container'
                        }`}
                      >
                        My Library
                      </Link>
                      <Link
                        to="/how-it-works"
                        onClick={() => setDrawerOpen(false)}
                        className={`min-h-[44px] flex items-center px-3 rounded-[8px] font-label text-[14px] font-medium transition-colors ${
                          isHowItWorksActive
                            ? 'bg-surface-container text-accent'
                            : 'text-on-surface hover:bg-surface-container'
                        }`}
                      >
                        How it works
                      </Link>

                      {user ? (
                        <div className="mt-3 pt-3 border-t border-outline-variant flex flex-col gap-2">
                          <div className="flex items-center gap-2.5 px-3 py-1.5">
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-accent-container text-on-accent-container text-[12px] font-semibold shrink-0">
                              {userInitial}
                            </span>
                            <div className="min-w-0">
                              <p className="text-[13px] font-medium text-on-surface truncate">
                                {user.name || 'Signed in'}
                              </p>
                              <p className="text-[12px] text-on-surface-variant truncate">{user.email}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="min-h-[44px] flex items-center gap-2 px-3 rounded-[8px] font-label text-[14px] font-medium text-on-surface-variant hover:bg-surface-container hover:text-on-surface cursor-pointer text-left"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Sign out</span>
                          </button>
                        </div>
                      ) : (
                        <Link
                          to="/login"
                          onClick={() => setDrawerOpen(false)}
                          className={`min-h-[44px] flex items-center gap-2 px-3 rounded-[8px] font-label text-[14px] font-medium transition-colors ${
                            isAuthActive
                              ? 'bg-surface-container text-accent'
                              : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                          }`}
                        >
                          <User className="w-4 h-4" />
                          <span>Sign in</span>
                        </Link>
                      )}
                    </Drawer.Body>
                  </div>

                  <Drawer.Footer className="flex flex-col gap-4 border-t border-outline-variant pt-5 p-0 items-stretch">
                    <Link
                      to="/chat"
                      onClick={() => setDrawerOpen(false)}
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-[8px] bg-primary text-on-primary font-label text-[14px] font-medium hover:bg-on-accent-container hover:text-on-accent transition-colors"
                    >
                      <span>Open Chatbot</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Drawer.Footer>
                </Drawer.Content>
              </Drawer.Positioner>
            </Portal>
          </Drawer.Root>
        </div>
      </div>
    </header>
  );
}
