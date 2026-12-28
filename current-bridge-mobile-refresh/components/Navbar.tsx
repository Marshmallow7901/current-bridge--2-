import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Wallet,
  CreditCard,
  Send,
  Clock3,
  Settings,
  ShieldCheck,
  Home,
  ChevronDown,
  LogOut,
  Menu,
  X,
  Info,
  Database,
  RefreshCw
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isConnected: boolean;
  onDisconnect: () => void;
  onToggleLanding: () => void;
  onNavigate: (target: string) => void;
  isLandingMode: boolean;
  dbStatus?: 'connected' | 'syncing' | 'error';
}

const accountLinks = [
  { label: 'Profile & settings', target: 'Settings', icon: Settings },
  { label: 'Security', target: 'security', icon: ShieldCheck },
  { label: 'About Current', target: 'protocol', icon: Info }
];

const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  isConnected,
  onDisconnect,
  onToggleLanding,
  onNavigate,
  isLandingMode,
  dbStatus = 'connected'
}) => {
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const tabs = [
    { label: 'Swap', icon: ArrowLeftRight },
    { label: 'Assets', icon: Wallet },
    { label: 'Cards', icon: CreditCard },
    { label: 'Payments', shortLabel: 'Pay', icon: Send },
    { label: 'Activity', icon: Clock3 }
  ];

  const landingLinks = [
    { label: 'How it works', target: '#features' },
    { label: 'Safety', target: 'security' },
    { label: 'About', target: 'protocol' }
  ];

  const goToTab = (tab: string) => {
    setActiveTab(tab);
    onNavigate('dashboard');
    setMobileMenuOpen(false);
    setAccountOpen(false);
  };

  const goToPage = (target: string) => {
    if (target.startsWith('#') && isLandingMode) {
      document.getElementById(target.slice(1))?.scrollIntoView({ behavior: 'smooth' });
    } else {
      onNavigate(target.replace('#', ''));
    }
    setMobileMenuOpen(false);
    setAccountOpen(false);
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-5 md:pt-4">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0b1422]/90 px-3 py-3 shadow-[0_16px_50px_rgba(0,0,0,.35)] backdrop-blur-2xl md:rounded-2xl md:px-5">
          <button
            type="button"
            onClick={() => isLandingMode ? window.scrollTo({ top: 0, behavior: 'smooth' }) : goToTab('Swap')}
            className="flex shrink-0 items-center gap-2.5 rounded-xl text-left"
            aria-label="Current home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-200/15 bg-sky-300/10 text-sky-200">
              <ArrowLeftRight size={19} strokeWidth={2.1} />
            </span>
            <span className="text-[17px] font-semibold tracking-tight text-white">Current</span>
          </button>

          {!isLandingMode && isConnected && (
            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 lg:flex">
              {dbStatus === 'syncing'
                ? <RefreshCw size={12} className="animate-spin text-amber-300" />
                : <Database size={12} className="text-emerald-300" />}
              <span className="text-[11px] text-slate-400">
                {dbStatus === 'syncing' ? 'Saving demo changes' : 'Demo account'}
              </span>
            </div>
          )}

          {isLandingMode ? (
            <div className="hidden items-center gap-1 md:flex">
              {landingLinks.map((link) => (
                <button
                  type="button"
                  key={link.label}
                  onClick={() => goToPage(link.target)}
                  className="rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
                >
                  {link.label}
                </button>
              ))}
              <button
                type="button"
                onClick={onToggleLanding}
                className="ml-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-100"
              >
                {isConnected ? 'Open account' : 'Sign in'}
              </button>
            </div>
          ) : (
            <>
              <div className="hidden items-center gap-1 rounded-xl border border-white/[0.07] bg-white/[0.035] p-1 md:flex">
                {tabs.map(({ label, icon: Icon }) => {
                  const selected = activeTab === label;
                  return (
                    <button
                      type="button"
                      key={label}
                      onClick={() => goToTab(label)}
                      className={`relative flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm transition ${
                        selected
                          ? 'bg-white text-slate-950 shadow-sm'
                          : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <Icon size={15} />
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="relative flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAccountOpen((open) => !open)}
                  className="flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3 text-sm text-slate-200 transition hover:bg-white/10"
                  aria-expanded={accountOpen}
                  aria-label="Open account menu"
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-300" />
                  <span className="hidden sm:inline">Account</span>
                  <ChevronDown size={14} className={`text-slate-400 transition-transform ${accountOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {accountOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: .98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: .98 }}
                      transition={{ duration: .16 }}
                      className="absolute right-0 top-full mt-2 hidden w-60 overflow-hidden rounded-2xl border border-white/10 bg-[#101b2b] p-2 shadow-2xl md:block"
                    >
                      <div className="mb-1 border-b border-white/[0.08] px-3 py-3">
                        <p className="text-sm font-medium text-white">Your account</p>
                        <p className="mt-1 text-xs text-slate-500">Manage your details and preferences</p>
                      </div>
                      {accountLinks.map(({ label, target, icon: Icon }) => (
                        <button
                          type="button"
                          key={target}
                          onClick={() => target === 'Settings' ? goToTab('Settings') : goToPage(target)}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
                        >
                          <Icon size={16} className="text-slate-400" />
                          {label}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => { onDisconnect(); setAccountOpen(false); }}
                        className="mt-1 flex w-full items-center gap-3 rounded-xl border-t border-white/[0.08] px-3 py-3 text-left text-sm text-rose-300 transition hover:bg-rose-400/[0.08]"
                      >
                        <LogOut size={16} />
                        Sign out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          )}

          {isLandingMode && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-slate-200 md:hidden"
              aria-label="Open navigation"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          )}
        </nav>

        <AnimatePresence>
          {isLandingMode && mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mx-auto mt-2 max-w-7xl rounded-2xl border border-white/10 bg-[#101b2b]/95 p-2 shadow-xl backdrop-blur-xl md:hidden"
            >
              {landingLinks.map((link) => (
                <button
                  type="button"
                  key={link.label}
                  onClick={() => goToPage(link.target)}
                  className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm text-slate-200 hover:bg-white/[0.06]"
                >
                  {link.label}
                  <span className="text-slate-500">›</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => { onToggleLanding(); setMobileMenuOpen(false); }}
                className="mt-1 w-full rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-950"
              >
                {isConnected ? 'Open account' : 'Sign in'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {!isLandingMode && isConnected && (
        <div className="fixed inset-x-3 bottom-3 z-50 md:hidden">
          <div className="mx-auto flex max-w-md items-center justify-around rounded-2xl border border-white/10 bg-[#0b1422]/95 px-1.5 py-2 shadow-[0_16px_50px_rgba(0,0,0,.55)] backdrop-blur-2xl">
            {tabs.map(({ label, shortLabel, icon: Icon }) => {
              const selected = activeTab === label;
              return (
                <button
                  type="button"
                  key={label}
                  onClick={() => goToTab(label)}
                  className={`flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 transition ${
                    selected ? 'bg-sky-300/10 text-sky-200' : 'text-slate-400 hover:text-white'
                  }`}
                  aria-current={selected ? 'page' : undefined}
                >
                  <Icon size={18} strokeWidth={selected ? 2.2 : 1.8} />
                  <span className="text-[10px] font-medium">{shortLabel || label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setAccountOpen((open) => !open)}
              className={`flex min-h-12 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 ${
                accountOpen ? 'bg-sky-300/10 text-sky-200' : 'text-slate-400'
              }`}
              aria-label="More account options"
            >
              <Menu size={18} />
              <span className="text-[10px] font-medium">More</span>
            </button>
          </div>
          <AnimatePresence>
            {accountOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="mb-2 ml-auto w-60 rounded-2xl border border-white/10 bg-[#101b2b] p-2 shadow-2xl"
              >
                {accountLinks.map(({ label, target, icon: Icon }) => (
                  <button
                    type="button"
                    key={target}
                    onClick={() => target === 'Settings' ? goToTab('Settings') : goToPage(target)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-slate-300 hover:bg-white/[0.06]"
                  >
                    <Icon size={16} />
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => { onToggleLanding(); setAccountOpen(false); }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-slate-300 hover:bg-white/[0.06]"
                >
                  <Home size={16} />
                  Home
                </button>
                <button
                  type="button"
                  onClick={() => { onDisconnect(); setAccountOpen(false); }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-rose-300 hover:bg-rose-400/[0.08]"
                >
                  <LogOut size={16} />
                  Sign out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </>
  );
};

export default Navbar;
