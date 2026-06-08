
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wallet, LogOut, ChevronDown, ShieldCheck, Home, LayoutDashboard, Settings, Database, RefreshCw } from 'lucide-react';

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
  const tabs = ['Swap', 'Assets', 'Cards', 'Payments', 'Activity', 'Settings'];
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
    <nav className="fixed top-0 left-0 right-0 z-50 px-3 pt-3 md:px-4 md:pt-4">
      <div className="max-w-7xl mx-auto rounded-2xl md:rounded-3xl glass-panel border border-white/15 shadow-[0_10px_40px_rgba(0,0,0,0.25)] px-3 md:px-5 py-3">
        <div className="flex items-center justify-between gap-3">
          <button className="flex items-center gap-2.5" onClick={() => { setActiveTab('Swap'); onNavigate('landing'); }}>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#8de7ff] via-[#7aa2ff] to-[#c4c8ff] flex items-center justify-center shadow-[0_6px_20px_rgba(122,162,255,0.35)]">
              <div className="w-3.5 h-3.5 bg-[#0f1420] rounded-sm transform rotate-45" />
            </div>
            <span className="text-base md:text-lg font-semibold tracking-tight text-white">Current</span>
          </button>

          {!isLandingMode && isConnected && (
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
              {dbStatus === 'syncing' ? <RefreshCw size={12} className="text-amber-300 animate-spin" /> : <Database size={12} className="text-[#8de7ff]" />}
              <span className="text-[10px] font-mono text-slate-300">{dbStatus === 'syncing' ? 'Syncing' : 'Ledger healthy'}</span>
            </div>
          )}

          <div className="hidden md:flex items-center gap-2 rounded-2xl bg-white/5 border border-white/10 p-1.5">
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
                className={`px-3 py-1.5 rounded-xl text-xs transition-colors ${
                  !isLandingMode && activeTab === label ? 'bg-white text-[#0d1421] font-semibold' : 'text-slate-200 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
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
                  className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-2"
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
              className={`shrink-0 px-3 py-1.5 rounded-lg text-xs border ${
                !isLandingMode && activeTab === label ? 'bg-white text-[#101521] border-white' : 'border-white/20 text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
