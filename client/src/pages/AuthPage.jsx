import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandMark from '../components/BrandMark';
import authBookArtwork from '../assets/auth-book-landscape.webp';

function FieldError({ id, message }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          id={id}
          role="alert"
          initial={{ opacity: 0, height: 0, y: -2 }}
          animate={{ opacity: 1, height: 'auto', y: 0 }}
          exit={{ opacity: 0, height: 0, y: -2 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
          className="overflow-hidden font-body text-[13px] leading-[18px] text-accent"
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

function PasswordInput({
  id,
  name,
  value,
  onChange,
  placeholder,
  autoComplete,
  showPassword,
  onToggleVisibility,
  hasError,
  describedBy,
  toggleLabel,
}) {
  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={showPassword ? 'text' : 'password'}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-invalid={hasError ? 'true' : 'false'}
        aria-describedby={hasError ? describedBy : undefined}
        className={`h-12 w-full rounded-[12px] border bg-surface-container pl-4 pr-12 font-body text-[15px] text-on-surface placeholder:text-on-surface-variant/60 transition-colors duration-150 focus:outline-none focus:ring-1 ${
          hasError
            ? 'border-accent focus:border-accent focus:ring-accent'
            : 'border-outline hover:border-on-surface-variant/50 focus:border-accent focus:ring-accent'
        }`}
      />
      <button
        type="button"
        onClick={onToggleVisibility}
        aria-label={toggleLabel}
        aria-pressed={showPassword}
        className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-[8px] text-on-surface-variant hover:text-on-surface transition-colors duration-150 cursor-pointer"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={showPassword ? 'hide' : 'show'}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.14, ease: 'easeInOut' }}
            className="inline-flex"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" aria-hidden="true" />
            )}
          </motion.span>
        </AnimatePresence>
      </button>
    </div>
  );
}

export default function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, login, signup } = useAuth();
  const prefersReducedMotion = useReducedMotion();

  const isLogin = location.pathname !== '/register';

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/library', { replace: true });
    }
  }, [navigate, user]);

  const switchMode = () => {
    setFieldErrors({});
    setServerError('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (serverError) setServerError('');
  };

  const validate = () => {
    const nextErrors = {};
    if (!isLogin && !username.trim()) {
      nextErrors.username = 'Choose a username.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!isLogin) {
      if (password.length < 8) {
        nextErrors.password = 'Use at least 8 characters.';
      }
      if (!confirmPassword || confirmPassword !== password) {
        nextErrors.confirmPassword = 'Passwords do not match.';
      }
    } else if (!password.trim()) {
      nextErrors.password = 'Enter your password.';
    }
    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      if (isLogin) {
        await login(email.trim(), password);
      } else {
        await signup(username.trim(), email.trim(), password);
      }
      navigate('/chat');
    } catch (requestError) {
      setServerError(
        requestError.message ||
          (isLogin
            ? 'Unable to log in with those credentials.'
            : 'Unable to create your account.'),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-72px)] bg-surface text-on-surface flex flex-col">
      {/* Subtle SVG grain texture */}
      <svg
        className="pointer-events-none fixed inset-0 z-30 w-full h-full opacity-[0.025]"
        aria-hidden="true"
      >
        <filter id="auth-editorial-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#auth-editorial-grain)" />
      </svg>

      {/* Mobile Compact Artwork Banner (< lg) */}
      <section className="lg:hidden relative h-44 overflow-hidden border-b border-outline-variant bg-[#0C100F] text-[#F5F3EA] shrink-0">
        <motion.img
          src={authBookArtwork}
          decoding="async"
          alt="Paper-sculpted illustration of an open book unfolding into layered mountains and pine trees"
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.05 }}
          animate={{ opacity: 0.92, scale: 1 }}
          transition={{ duration: 0.65, ease: 'easeInOut' }}
          className="w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0C100F] via-[#0C100F]/55 to-[#0C100F]/75"
          aria-hidden="true"
        />
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1, ease: 'easeInOut' }}
          className="absolute inset-0 px-5 py-4 flex flex-col justify-end"
        >
          <p className="font-display font-medium text-[28px] leading-[34px] tracking-[-0.4px] text-[#F5F3EA]">
            Every question
            <span className="block font-editorial italic font-normal text-[#B6D5C1]">
              opens a new page.
            </span>
          </p>
        </motion.div>
      </section>

      {/* Split-Screen Authentication Grid */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[52fr_48fr] min-h-0">
        {/* LEFT SIDE (52% on Desktop): Signature Open-Book Illustration + Editorial Headline */}
        <section className="hidden lg:flex relative overflow-hidden bg-[#0C100F] text-[#F5F3EA] flex-col justify-between p-10 xl:p-14">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <motion.img
              src={authBookArtwork}
              decoding="async"
              alt="Paper-sculpted illustration of an open book unfolding into layered mountains, pine trees, and a moonlit sky"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.04 }}
              animate={{ opacity: 0.95, scale: 1 }}
              transition={{ duration: 0.75, ease: 'easeInOut' }}
              className="w-full h-full object-contain object-bottom auth-artwork-blend"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0C100F] via-[#0C100F]/82 to-transparent" />
          </div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: 'easeInOut' }}
            className="relative z-10 max-w-md flex flex-col gap-3 pt-2"
          >
            <h1 className="font-display font-medium text-[40px] leading-[46px] tracking-[-0.8px] text-[#F5F3EA] text-balance">
              Every question
              <span className="block font-editorial italic font-normal text-[#B6D5C1] mt-0.5">
                opens a new page.
              </span>
            </h1>
            <p className="font-body text-[15px] leading-[24px] text-[#B3BDB6] max-w-sm text-pretty">
              Explore your notes. Discover connections. Continue learning.
            </p>
          </motion.div>

          <div className="relative z-10" />
        </section>

        {/* RIGHT SIDE (48% on Desktop): Centered Form */}
        <section className="lg:border-l border-outline-variant bg-surface flex items-center justify-center px-5 sm:px-8 py-8 lg:py-10">
          <div className="w-full max-w-[410px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={isLogin ? 'login' : 'register'}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: 'easeInOut' }}
                className="flex flex-col gap-5 sm:gap-6"
              >
                {/* Brand Mark + Heading */}
                <div className="flex flex-col gap-1.5">
                  <div className="hidden lg:block mb-1">
                    <BrandMark className="w-6 h-6 text-accent" />
                  </div>
                  <h2 className="font-headline text-[28px] leading-[34px] lg:text-[24px] lg:leading-[30px] tracking-[-0.4px] font-medium text-on-surface">
                    {isLogin ? 'Welcome back' : 'Create your account'}
                  </h2>
                  <p className="font-body text-[15px] leading-[24px] text-on-surface-variant">
                    {isLogin
                      ? 'Sign in to continue your learning journey.'
                      : 'Start building your Second Brain.'}
                  </p>
                </div>

                {/* Server Error Banner */}
                <AnimatePresence initial={false}>
                  {serverError && (
                    <motion.div
                      role="alert"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: 'easeInOut' }}
                      className="flex items-start gap-2.5 rounded-[10px] border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-[13px] leading-[19px] text-red-700 dark:text-red-200"
                    >
                      <AlertCircle className="w-4 h-4 text-red-500 dark:text-red-300 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{serverError}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Authentication Form */}
                <form
                  onSubmit={handleSubmit}
                  className={`flex flex-col ${isLogin ? 'gap-4 sm:gap-5' : 'gap-3.5'}`}
                  noValidate
                >
                  {!isLogin && (
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="auth-username"
                        className="font-label text-[14px] font-medium text-on-surface"
                      >
                        Username
                      </label>
                      <input
                        id="auth-username"
                        name="username"
                        type="text"
                        autoComplete="username"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          clearFieldError('username');
                        }}
                        placeholder="Choose a username"
                        aria-invalid={fieldErrors.username ? 'true' : 'false'}
                        aria-describedby={fieldErrors.username ? 'auth-username-error' : undefined}
                        className={`h-12 w-full rounded-[12px] border bg-surface-container px-4 font-body text-[15px] text-on-surface placeholder:text-on-surface-variant/60 transition-colors duration-150 focus:outline-none focus:ring-1 ${
                          fieldErrors.username
                            ? 'border-accent focus:border-accent focus:ring-accent'
                            : 'border-outline hover:border-on-surface-variant/50 focus:border-accent focus:ring-accent'
                        }`}
                      />
                      <FieldError id="auth-username-error" message={fieldErrors.username} />
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="auth-email"
                      className="font-label text-[14px] font-medium text-on-surface"
                    >
                      Email address
                    </label>
                    <input
                      id="auth-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFieldError('email');
                      }}
                      placeholder="you@example.com"
                      aria-invalid={fieldErrors.email ? 'true' : 'false'}
                      aria-describedby={fieldErrors.email ? 'auth-email-error' : undefined}
                      className={`h-12 w-full rounded-[12px] border bg-surface-container px-4 font-body text-[15px] text-on-surface placeholder:text-on-surface-variant/60 transition-colors duration-150 focus:outline-none focus:ring-1 ${
                        fieldErrors.email
                          ? 'border-accent focus:border-accent focus:ring-accent'
                          : 'border-outline hover:border-on-surface-variant/50 focus:border-accent focus:ring-accent'
                      }`}
                    />
                    <FieldError id="auth-email-error" message={fieldErrors.email} />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="auth-password"
                      className="font-label text-[14px] font-medium text-on-surface"
                    >
                      Password
                    </label>
                    <PasswordInput
                      id="auth-password"
                      name="password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearFieldError('password');
                      }}
                      placeholder={isLogin ? 'Enter your password' : 'Create a password'}
                      autoComplete={isLogin ? 'current-password' : 'new-password'}
                      showPassword={showPassword}
                      onToggleVisibility={() => setShowPassword((prev) => !prev)}
                      hasError={Boolean(fieldErrors.password)}
                      describedBy="auth-password-error"
                      toggleLabel={showPassword ? 'Hide password' : 'Show password'}
                    />
                    <FieldError id="auth-password-error" message={fieldErrors.password} />
                  </div>

                  {!isLogin && (
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="auth-confirm-password"
                        className="font-label text-[14px] font-medium text-on-surface"
                      >
                        Confirm password
                      </label>
                      <PasswordInput
                        id="auth-confirm-password"
                        name="confirmPassword"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          clearFieldError('confirmPassword');
                        }}
                        placeholder="Re-enter your password"
                        autoComplete="new-password"
                        showPassword={showConfirmPassword}
                        onToggleVisibility={() => setShowConfirmPassword((prev) => !prev)}
                        hasError={Boolean(fieldErrors.confirmPassword)}
                        describedBy="auth-confirm-error"
                        toggleLabel={
                          showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                        }
                      />
                      <FieldError id="auth-confirm-error" message={fieldErrors.confirmPassword} />
                    </div>
                  )}

                  {isLogin && (
                    <div className="flex items-center justify-between">
                      <label className="inline-flex items-center gap-2.5 min-h-[44px] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          name="remember"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="h-4 w-4 rounded-[4px] border border-outline bg-surface-container accent-[var(--sb-accent)] focus:ring-2 focus:ring-accent focus:ring-offset-0 cursor-pointer"
                        />
                        <span className="font-body text-[13px] text-on-surface-variant">
                          Remember me
                        </span>
                      </label>
                    </div>
                  )}

                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={
                      isSubmitting || prefersReducedMotion ? undefined : { y: -1 }
                    }
                    whileTap={
                      isSubmitting || prefersReducedMotion ? undefined : { scale: 0.99 }
                    }
                    transition={{ duration: 0.18, ease: 'easeInOut' }}
                    className="group mt-1 h-12 w-full rounded-[8px] bg-primary text-on-primary font-label text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors duration-150 hover:bg-on-accent-container hover:text-on-accent disabled:opacity-70 disabled:cursor-wait cursor-pointer"
                  >
                    <span>
                      {isSubmitting
                        ? isLogin
                          ? 'Signing in…'
                          : 'Creating account…'
                        : isLogin
                          ? 'Sign in'
                          : 'Create account'}
                    </span>
                    {isSubmitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    )}
                  </motion.button>
                </form>

                {/* Account Switch */}
                <p className="font-body text-[13px] text-on-surface-variant text-center pt-1">
                  {isLogin ? "Don't have an account?" : 'Already have an account?'}
                  <Link
                    to={isLogin ? '/register' : '/login'}
                    onClick={switchMode}
                    className="font-label font-medium text-accent hover:underline underline-offset-4 ml-1.5"
                  >
                    {isLogin ? 'Create account' : 'Sign in'}
                  </Link>
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>
      </main>
    </div>
  );
}
