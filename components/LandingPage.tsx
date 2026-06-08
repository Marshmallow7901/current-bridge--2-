
import React from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowRight, ShieldCheck, Sparkles, LayoutDashboard, CreditCard, 
  RefreshCw, Bell, Lock 
} from 'lucide-react';

interface LandingPageProps {
  onEnter: () => void;
  onShowWhitepaper: () => void;
  onNavigate: (target: string) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onEnter, onShowWhitepaper, onNavigate }) => {
  return (
    <div className="relative min-h-screen overflow-x-hidden scroll-smooth px-4 sm:px-6">
      <div className="pointer-events-none absolute inset-0 ambient-grid opacity-20" />
      <div className="pointer-events-none absolute -top-40 -right-32 h-[28rem] w-[28rem] rounded-full bg-[#8de7ff]/20 blur-[120px]" />
      <div className="pointer-events-none absolute top-[35%] -left-44 h-[30rem] w-[30rem] rounded-full bg-[#7aa2ff]/20 blur-[130px]" />

      <section className="relative max-w-7xl mx-auto pt-36 md:pt-44 pb-16 md:pb-24 grid lg:grid-cols-2 gap-10 items-center">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }} className="space-y-7">
          <div className="inline-flex items-center gap-2 rounded-full glass-panel border-white/20 px-3 py-1.5">
            <Sparkles size={12} className="text-[#8de7ff]" />
            <span className="text-[11px] text-slate-200">Simple crypto-to-fiat for everyone</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight leading-tight text-white">
            Bridge crypto to cash with
            <span className="bg-gradient-to-r from-[#e5f0ff] via-[#bfe7ff] to-[#9ab6ff] bg-clip-text text-transparent"> calm, clear design.</span>
          </h1>

          <p className="text-slate-300 text-base md:text-lg max-w-xl leading-relaxed">
            Current gives you a clean path from wallet to bank with transparent fees, guided progress, and easy navigation on both desktop and mobile.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <button onClick={onEnter} className="rounded-2xl bg-white px-6 py-3.5 text-[#101521] font-semibold flex items-center justify-center gap-2 hover:bg-slate-100 transition-colors">
              Open Dashboard <ArrowRight size={16} />
            </button>
            <button onClick={onShowWhitepaper} className="rounded-2xl glass-panel border-white/20 px-6 py-3.5 text-white font-medium hover:border-white/35 transition-colors">
              Read Whitepaper
            </button>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.1 }} className="relative">
          <div className="glass-panel rounded-[2rem] p-5 md:p-6 border-white/20 shadow-[0_20px_80px_rgba(0,0,0,0.35)]">
            <div className="rounded-3xl border border-white/15 bg-gradient-to-br from-[#1d2638]/90 to-[#141c2d]/85 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-200">Transaction status</p>
                <span className="rounded-full bg-[#8de7ff]/15 text-[#cceeff] px-2.5 py-1 text-[11px]">Live</span>
              </div>
              {['Deposit detected', 'Contract confirmed', 'Fiat payout initiated', 'Settled in bank'].map((step, i) => (
                <div key={step} className="flex items-center gap-3">
                  <div className={`h-2.5 w-2.5 rounded-full ${i < 3 ? 'bg-[#8de7ff]' : 'bg-white/30'}`} />
                  <span className="text-sm text-slate-200">{step}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
                <span>Estimated payout</span>
                <span className="text-white font-semibold">R 52,310.20</span>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-5 -left-4 glass-panel rounded-2xl border-white/20 px-4 py-3 flex items-center gap-2">
            <Lock size={14} className="text-[#8de7ff]" />
            <span className="text-xs text-slate-200">MPC secure by design</span>
          </div>
        </motion.div>
      </section>

      <section id="features" className="max-w-7xl mx-auto py-10 md:py-16">
        <div className="grid md:grid-cols-3 gap-4 md:gap-5">
          {[
            {
              title: 'Easy Navigation',
              copy: 'A guided layout with clear tabs and focused actions keeps every task obvious.',
              icon: LayoutDashboard
            },
            {
              title: 'Transparent Costs',
              copy: 'See network, protocol, and banking fees before you confirm.',
              icon: RefreshCw
            },
            {
              title: 'Smart Alerts',
              copy: 'Set rate alerts via push, email, or SMS to move when conditions are right.',
              icon: Bell
            }
          ].map((feature) => (
            <motion.div key={feature.title} whileHover={{ y: -4 }} className="glass-panel rounded-3xl border-white/15 p-6 md:p-7">
              <feature.icon size={20} className="text-[#8de7ff] mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{feature.copy}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="security" className="max-w-7xl mx-auto py-8 md:py-14">
        <div className="rounded-[2rem] glass-panel border-white/15 p-7 md:p-10 grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#b9dbff] mb-2">Security and compliance</p>
            <h2 className="text-3xl md:text-4xl font-semibold text-white mb-3">Bank-level safety without the complexity.</h2>
            <p className="text-slate-300 leading-relaxed mb-5">Tiered verification, anti-phishing code support, and whitelist cooldown controls are built into the experience so everyday users stay protected.</p>
            <button onClick={() => onNavigate('security')} className="rounded-xl bg-white/10 border border-white/20 text-white px-4 py-2.5 hover:bg-white/15">Explore Security</button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <ShieldCheck size={18} className="text-[#8de7ff] mb-2" />
              <p className="text-sm font-medium text-white">Verification tiers</p>
              <p className="text-xs text-slate-300 mt-1">Clear limits and document status tracking.</p>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <CreditCard size={18} className="text-[#8de7ff] mb-2" />
              <p className="text-sm font-medium text-white">Fast settlement</p>
              <p className="text-xs text-slate-300 mt-1">Simple handoff between crypto and bank rails.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto py-14 md:py-20 mb-12 text-center">
        <div className="rounded-[2.25rem] glass-panel border-white/15 p-8 md:p-14">
          <h2 className="text-3xl md:text-5xl font-semibold text-white mb-4">Ready to use the platform?</h2>
          <p className="text-slate-300 max-w-2xl mx-auto mb-7">The interface is designed for beginners and power users alike: fewer decisions, clearer steps, and safer transactions.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={onEnter} className="rounded-2xl bg-white text-[#101521] px-6 py-3.5 font-semibold inline-flex items-center justify-center gap-2 hover:bg-slate-100">
              Enter Platform <LayoutDashboard size={16} />
            </button>
            <button onClick={() => onNavigate('protocol')} className="rounded-2xl bg-white/10 border border-white/20 px-6 py-3.5 text-white hover:bg-white/15">
              View Protocol
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
