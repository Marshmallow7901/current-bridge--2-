
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet,
  LogOut,
  ChevronDown,
  ShieldCheck,
  Home,
  LayoutDashboard,
  Settings,
  Database,
  RefreshCw,
  Repeat,
  Landmark,
  CreditCard,
  Send,
  List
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

const Navbar: React.FC<NavbarProps> = ({ 
  activeTab, setActiveTab, isConnected, onDisconnect, onToggleLanding, 
  onNavigate, isLandingMode, dbStatus = 'connected' 
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const tabs = ['Swap', 'Assets', 'Cards', 'Payments', 'Activity', 'Settings'];
  const mobileTabs: { label: string; icon: React.ReactNode }[] = [
    { label: 'Swap', icon: <Repeat size={15} /> },
    { label: 'Assets', icon: <Landmark size={15} /> },
    { label: 'Cards', icon: <CreditCard size={15} /> },
    { label: 'Payments', icon: <Send size={15} /> },
    { label: 'Activity', icon: <List size={15} /> }
  ];
  const landingLinks = [
    { id: '#features', label: 'Features' },
    { id: 'security', label: 'Security' },
    { id: 'protocol', label: 'Protocol' }
  ];

  const handleNavClick = (target: string) => {
    if (isLandingMode) {
      const el = document.getElementById(target.replace('#', ''));
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      onNavigate(target.replace('#', ''));
    }
  };

  return (
    <>
    <nav className="fixed top-0 left-0 right-0 z-50 px-3 pt-3 md:px-4 md:pt-4">
      <div className="max-w-7xl mx-auto rounded-2xl md:rounded-3xl glass-panel border border-white/15 shadow-[0_10px_40px_rgba(0,0,0,0.25)] px-3 md:px-5 py-3">
        <div className="flex items-center justify-between gap-3">
          <button className="flex items-center gap-2.5 group" onClick={() => { setActiveTab('Swap'); onNavigate('landing'); }}>
            <div className="w-8 h-8 flex items-center justify-center text-[var(--accent-lime)] group-hover:drop-shadow-[0_0_15px_rgba(204,255,0,0.8)] transition-all">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-7 h-7">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 20h16M6 20v-8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8M10 20v-4M14 20v-4M8 10c0-2.5 1.5-4 4-4s4 1.5 4 4" />
              </svg>
            </div>
            <span className="text-base md:text-lg font-semibold tracking-tight text-[var(--text-primary)]">Current</span>
          </button>

          {!isLandingMode && isConnected && (
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
              {dbStatus === 'syncing' ? <RefreshCw size={12} className="text-amber-300 animate-spin" /> : <Database size={12} className="text-[var(--accent-cyan)]" />}
              <span className="text-[10px] font-mono text-slate-300">{dbStatus === 'syncing' ? 'Syncing' : 'Ledger healthy'}</span>
            </div>
          )}

          <div className="hidden md:flex items-center gap-1 rounded-2xl bg-white/5 border border-white/10 p-1.5">
            {(isLandingMode ? landingLinks.map((item) => item.label) : tabs).map((label) => (
              <button
                key={label}
                onClick={() => {
                  if (isLandingMode) {
                    const target = landingLinks.find((item) => item.label === label);
                    if (target?.id.startsWith('#')) {
                      handleNavClick(target.id);
                    } else if (target) {
                      onNavigate(target.id);
                    }
                    return;
                  }
                  setActiveTab(label);
                  onNavigate('dashboard');
                }}
                className={`relative px-3 py-2 rounded-xl text-xs transition-colors ui-transition ${
                  !isLandingMode && activeTab === label ? 'bg-[var(--text-primary)] text-[var(--bg-primary)] font-semibold shadow-md' : 'text-slate-200 hover:text-white hover:bg-white/5'
                }`}
              >
                {label}
                {!isLandingMode && activeTab === label && (
                  <motion.span
                    layoutId="desktop-tab-indicator"
                    className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-7 h-[2px] rounded-full bg-[var(--accent-cyan)]"
                  />
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {isConnected && (
              <div className="hidden sm:flex items-center bg-black/40 border border-white/10 rounded-full p-1 cursor-pointer" onClick={() => setIsPro(!isPro)}>
                <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest transition-colors ${!isPro ? 'bg-white text-black' : 'text-slate-400'}`}>STD</div>
                <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest transition-colors ${isPro ? 'bg-cyber-lime text-black shadow-[0_0_10px_rgba(204,255,0,0.3)]' : 'text-slate-400'}`}>PRO</div>
              </div>
            )}

            <button
              onClick={onToggleLanding}
              className="hidden sm:flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs text-slate-200 hover:text-white"
            >
              {isLandingMode ? <LayoutDashboard size={14} /> : <Home size={14} />}
              {isLandingMode ? 'Dashboard' : 'Home'}
            </button>

            {isConnected ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-2 ui-transition hover:bg-white/10"
                >
                  <span className="w-2 h-2 rounded-full bg-[#8de7ff]" />
                  <span className="text-xs text-slate-200">Account</span>
                  <ChevronDown size={14} className={`text-slate-400 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {showUserMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.98 }}
                      className="absolute right-0 mt-2 w-56 rounded-2xl glass-panel border border-white/15 shadow-xl p-2"
                    >
                      <div className="px-3 py-2.5 border-b border-white/10 mb-1.5">
                        <p className="text-[10px] text-slate-400">Verified session</p>
                        <p className="text-xs text-white flex items-center gap-1.5"><ShieldCheck size={13} className="text-[#8de7ff]" /> Protected</p>
                      </div>
                      <button onClick={() => { setActiveTab('Assets'); onNavigate('dashboard'); setShowUserMenu(false); }} className="w-full text-left px-3 py-2 text-sm text-slate-200 hover:bg-white/10 rounded-lg flex items-center gap-2">
                        <Wallet size={15} /> Assets
                      </button>
                      <button onClick={() => { setActiveTab('Settings'); onNavigate('dashboard'); setShowUserMenu(false); }} className="w-full text-left px-3 py-2 text-sm text-slate-200 hover:bg-white/10 rounded-lg flex items-center gap-2">
                        <Settings size={15} /> Settings
                      </button>
                      <button onClick={() => { onDisconnect(); setShowUserMenu(false); }} className="w-full text-left px-3 py-2 text-sm text-rose-300 hover:bg-rose-500/10 rounded-lg flex items-center gap-2">
                        <LogOut size={15} /> Sign out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button onClick={onToggleLanding} className="rounded-xl bg-white text-[#101521] px-4 py-2 text-xs font-semibold hover:bg-slate-100">
                Sign in
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 md:hidden flex items-center gap-2 overflow-x-auto no-scrollbar">
          {(isLandingMode ? landingLinks.map((item) => item.label) : tabs).map((label) => (
            <button
              key={`mobile-${label}`}
              onClick={() => {
                if (isLandingMode) {
                  const target = landingLinks.find((item) => item.label === label);
                  if (target?.id.startsWith('#')) {
                    handleNavClick(target.id);
                  } else if (target) {
                    onNavigate(target.id);
                  }
                  return;
                }
                setActiveTab(label);
                onNavigate('dashboard');
              }}
              className={`shrink-0 px-4 py-2 rounded-xl text-xs border font-medium ui-transition ${
                !isLandingMode && activeTab === label ? 'bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)] shadow-md' : 'border-[var(--surface-border)] bg-[var(--surface-glass)] text-slate-200 hover:bg-white/10'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </nav>

    {!isLandingMode && isConnected && (
      <div className="md:hidden fixed bottom-3 left-3 right-3 z-50">
        <div className="glass-panel rounded-2xl border border-white/20 px-2 py-1.5 flex items-center justify-between shadow-[0_12px_42px_rgba(0,0,0,0.45)]">
          {mobileTabs.map((tab) => {
            const isActive = activeTab === tab.label;
            return (
              <button
                key={`mobile-dock-${tab.label}`}
                onClick={() => {
                  setActiveTab(tab.label);
                  onNavigate('dashboard');
                }}
                className={`relative flex-1 rounded-xl px-1.5 py-2 flex flex-col items-center gap-1 text-[10px] font-semibold uppercase tracking-wide ui-transition ${
                  isActive ? 'text-[var(--accent-cyan)] bg-white/10' : 'text-slate-300'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {isActive && <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[var(--accent-cyan)]" />}
              </button>
            );
          })}
          <button
            onClick={() => {
              setActiveTab('Settings');
              onNavigate('dashboard');
            }}
            className={`ml-1 rounded-xl px-2 py-2 flex flex-col items-center gap-1 text-[10px] font-semibold uppercase tracking-wide ui-transition ${
              activeTab === 'Settings' ? 'text-[var(--accent-cyan)] bg-white/10' : 'text-slate-300'
            }`}
            aria-label="Open settings"
          >
            <Settings size={15} />
            <span>More</span>
          </button>
        </div>
      </div>
    )}
    </>
  );
};

export default Navbar;
