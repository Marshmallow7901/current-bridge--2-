import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowDownToLine,
  ArrowLeftRight,
  Bell,
  ChevronDown,
  CreditCard,
  Download,
  Home,
  LogOut,
  MoreHorizontal,
  Settings,
  ShieldCheck,
  Wallet,
  X,
  Send
} from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isConnected: boolean;
  onDisconnect: () => void;
  onToggleLanding: () => void;
  onNavigate: (target: string) => void;
  isLandingMode: boolean;
  dbStatus?: 'connected' | 'syncing' | 'error';
  userName?: string;
}

const primaryItems = [
  { label: 'Dashboard', icon: Home },
  { label: 'Assets', icon: Wallet },
  { label: 'Cards', icon: CreditCard },
  { label: 'Payments', icon: Send },
  { label: 'Activity', icon: Activity },
  { label: 'Settings', icon: Settings }
];

const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  isConnected,
  onDisconnect,
  onToggleLanding,
  onNavigate,
  isLandingMode,
  dbStatus = 'connected',
  userName
}) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    setIsInstalled(
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true
    );

    const handleInstallAvailable = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleInstallAvailable);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallAvailable);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const goToTab = (tab: string) => {
    setActiveTab(tab);
    onNavigate('dashboard');
    setMoreOpen(false);
    setAccountOpen(false);
  };

  const goToPage = (target: string) => {
    if (target.startsWith('#') && isLandingMode) {
      document.getElementById(target.slice(1))?.scrollIntoView({ behavior: 'smooth' });
    } else {
      onNavigate(target.replace('#', ''));
    }
    setMoreOpen(false);
    setAccountOpen(false);
  };

  const handleInstall = async () => {
    setMoreOpen(false);
    if (isInstalled) return;
    if (installPrompt) {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === 'accepted') setIsInstalled(true);
      setInstallPrompt(null);
      return;
    }
    setShowInstallHelp(true);
  };

  const Logo = (
    <button
      type="button"
      onClick={() => isLandingMode ? window.scrollTo({ top: 0, behavior: 'smooth' }) : goToTab('Dashboard')}
      className="flex items-center gap-2.5 text-left"
      aria-label="Current dashboard"
    >
      <img src="/favicon.svg" alt="" className="h-10 w-10 rounded-xl" />
      <span className="text-lg font-semibold tracking-tight text-white">Current</span>
    </button>
  );

  if (isLandingMode || !isConnected) {
    return (
      <>
        <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.07] bg-[#06111d]/90 px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            {Logo}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goToPage('security')}
                className="hidden rounded-xl px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 sm:block"
              >
                Security
              </button>
              <button
                type="button"
                onClick={onToggleLanding}
                className="rounded-xl bg-emerald-300 px-5 py-2.5 text-sm font-bold text-[#06111d] transition hover:bg-emerald-200"
              >
                {isConnected ? 'Open account' : 'Sign in'}
              </button>
              {!isInstalled && (
                <button
                  type="button"
                  onClick={handleInstall}
                  aria-label="Add Current to home screen"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-slate-300 transition hover:bg-white/5"
                >
                  <Download size={17} />
                </button>
              )}
            </div>
          </div>
        </header>
        {showInstallHelp && <InstallHelp onClose={() => setShowInstallHelp(false)} />}
      </>
    );
  }

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[220px] flex-col border-r border-white/[0.07] bg-[#07111e] px-4 py-6 lg:flex">
        <div className="mb-9 px-1">{Logo}</div>
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-600">Workspace</p>
        <nav className="flex-1 space-y-1" aria-label="Main navigation">
          {primaryItems.map(({ label, icon: Icon }) => {
            const selected = activeTab === label;
            return (
              <button
                type="button"
                key={label}
                onClick={() => goToTab(label)}
                aria-current={selected ? 'page' : undefined}
                className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium transition ${
                  selected
                    ? 'bg-gradient-to-r from-emerald-500/25 to-emerald-500/5 text-emerald-200 ring-1 ring-inset ring-emerald-300/15'
                    : 'text-slate-400 hover:bg-white/[0.045] hover:text-white'
                }`}
              >
                <Icon size={18} />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="mb-5 rounded-2xl border border-emerald-300/15 bg-gradient-to-br from-emerald-300/[0.1] to-cyan-400/[0.03] p-4">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-300/10 text-emerald-300">
            <ArrowLeftRight size={19} />
          </div>
          <p className="text-sm font-semibold text-white">Your money, in view.</p>
          <p className="mt-1 text-xs leading-5 text-slate-400">Explore your demo portfolio and account tools.</p>
          <button type="button" onClick={() => goToTab('Assets')} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:text-emerald-200">
            Explore assets <ArrowDownToLine size={13} />
          </button>
        </div>

        <div className="flex items-center gap-2 border-t border-white/[0.08] pt-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-700 text-xs font-bold text-white">
            {(userName || 'CB').slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-200">{userName || 'Account'}</p>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] text-slate-500">
              <span className={`h-1.5 w-1.5 rounded-full ${dbStatus === 'error' ? 'bg-rose-400' : dbStatus === 'syncing' ? 'bg-amber-300' : 'bg-emerald-300'}`} />
              {dbStatus === 'syncing' ? 'Saving preview' : 'Demo account'}
            </p>
          </div>
          <button type="button" onClick={onDisconnect} title="Sign out" aria-label="Sign out" className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-rose-300">
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      <header className="fixed inset-x-0 top-0 z-30 border-b border-white/[0.06] bg-[#070f1c]/85 px-4 py-3 backdrop-blur-xl lg:left-[220px] lg:h-[76px] lg:px-7 lg:py-0">
        <div className="flex h-10 items-center justify-between gap-4 lg:h-full">
          <div className="lg:hidden">{Logo}</div>
          <label className="hidden max-w-md flex-1 items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.035] px-3.5 py-2.5 text-slate-500 lg:flex">
            <span className="sr-only">Search dashboard</span>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="m16 16 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              placeholder="Search anything… (e.g. assets, cards, payments)"
              className="w-full bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-500"
            />
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goToTab('Activity')}
              aria-label="View activity and notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-300 transition hover:bg-white/[0.06]"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-400" />
            </button>
            <div className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => setAccountOpen((open) => !open)}
                aria-expanded={accountOpen}
                className="flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs font-medium text-slate-200 transition hover:bg-white/[0.08]"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                Account <ChevronDown size={14} className="text-slate-400" />
              </button>
              <AnimatePresence>
                {accountOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-white/10 bg-[#101b2b] p-2 shadow-2xl"
                  >
                    <button type="button" onClick={() => goToTab('Settings')} className="flex w-full items-center gap-2 rounded-xl px-3 py-3 text-left text-sm text-slate-300 hover:bg-white/[0.06]">
                      <Settings size={16} /> Account settings
                    </button>
                    <button type="button" onClick={() => goToPage('security')} className="flex w-full items-center gap-2 rounded-xl px-3 py-3 text-left text-sm text-slate-300 hover:bg-white/[0.06]">
                      <ShieldCheck size={16} /> Security
                    </button>
                    <button type="button" onClick={handleInstall} className="flex w-full items-center gap-2 rounded-xl px-3 py-3 text-left text-sm text-slate-300 hover:bg-white/[0.06]">
                      <Download size={16} /> {isInstalled ? 'App installed' : 'Add to home screen'}
                    </button>
                    <button type="button" onClick={() => { onDisconnect(); setAccountOpen(false); }} className="flex w-full items-center gap-2 rounded-xl border-t border-white/[0.08] px-3 py-3 text-left text-sm text-rose-300 hover:bg-rose-400/[0.08]">
                      <LogOut size={16} /> Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-700 text-[11px] font-semibold text-white lg:hidden">
              {(userName || 'CB').slice(0, 2).toUpperCase()}
            </span>
          </div>
        </div>
      </header>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.1] bg-[#07111e]/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur-xl lg:hidden" aria-label="Mobile navigation">
        <div className="mx-auto grid max-w-lg grid-cols-4">
          {[
            { label: 'Dashboard', icon: Home },
            { label: 'Assets', icon: Wallet },
            { label: 'Cards', icon: CreditCard }
          ].map(({ label, icon: Icon }) => {
            const selected = activeTab === label;
            return (
              <button
                type="button"
                key={label}
                onClick={() => goToTab(label)}
                aria-current={selected ? 'page' : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium transition ${
                  selected ? 'text-emerald-300' : 'text-slate-500 hover:text-slate-200'
                }`}
              >
                <Icon size={20} strokeWidth={selected ? 2.4 : 1.8} />
                {label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen((open) => !open)}
            aria-expanded={moreOpen}
            className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium transition ${moreOpen ? 'text-emerald-300' : 'text-slate-500'}`}
          >
            {moreOpen ? <X size={20} /> : <MoreHorizontal size={20} />}
            More
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {moreOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 rounded-2xl border border-white/10 bg-[#101b2b] p-2 shadow-2xl lg:hidden"
          >
            {[
              { label: 'Payments', icon: Send },
              { label: 'Activity', icon: Activity },
              { label: 'Settings', icon: Settings }
            ].map(({ label, icon: Icon }) => (
              <button type="button" key={label} onClick={() => goToTab(label)} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm text-slate-200 hover:bg-white/[0.06]">
                <Icon size={17} className="text-slate-400" /> {label}
              </button>
            ))}
            {!isInstalled && (
              <button type="button" onClick={handleInstall} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm text-emerald-200 hover:bg-white/[0.06]">
                <Download size={17} /> Add to Home Screen
              </button>
            )}
            <button type="button" onClick={() => { onDisconnect(); setMoreOpen(false); }} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm text-rose-300 hover:bg-rose-400/[0.08]">
              <LogOut size={17} /> Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {showInstallHelp && <InstallHelp onClose={() => setShowInstallHelp(false)} />}
    </>
  );
};

const InstallHelp: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center" role="presentation" onClick={onClose}>
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-title"
      className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#101b2b] p-6 shadow-2xl"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <img src="/favicon.svg" alt="" className="h-11 w-11 rounded-xl" />
          <div>
            <h2 id="install-title" className="font-semibold text-white">Add Current to your home screen</h2>
            <p className="mt-1 text-xs text-slate-400">Open the demo like an app on your device.</p>
          </div>
        </div>
        <button type="button" onClick={onClose} aria-label="Close install instructions" className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white">
          <X size={18} />
        </button>
      </div>
      <div className="mt-5 space-y-3 text-sm leading-6 text-slate-300">
        <p><strong className="text-white">iPhone or iPad:</strong> open this page in Safari, tap Share, then choose <em>Add to Home Screen</em>.</p>
        <p><strong className="text-white">Android:</strong> open your browser menu and tap <em>Install app</em> or <em>Add to Home screen</em>.</p>
      </div>
      <p className="mt-4 rounded-xl border border-amber-300/10 bg-amber-300/[0.05] p-3 text-xs leading-5 text-amber-100/70">
        Current is a local demo preview, not a live financial service.
      </p>
      <button type="button" onClick={onClose} className="mt-5 min-h-11 w-full rounded-xl bg-emerald-300 px-4 text-sm font-semibold text-[#06111d] hover:bg-emerald-200">
        Got it
      </button>
    </section>
  </div>
);

export default Navbar;
