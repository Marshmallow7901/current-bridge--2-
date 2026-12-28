import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight, ShieldCheck, Sparkles, LayoutDashboard, CreditCard,
  RefreshCw, Bell, Lock, ArrowUpRight, Activity, Globe2, Wallet,
  Check, ChevronRight
} from 'lucide-react';

interface LandingPageProps {
  onEnter: () => void;
  onShowWhitepaper: () => void;
  onNavigate: (target: string) => void;
}

const features = [
  { icon: RefreshCw, number: '01', title: 'A clearer conversion journey', copy: 'Understand the steps between a digital asset and a potential ZAR payout, without a cluttered interface.' },
  { icon: ShieldCheck, number: '02', title: 'Clarity before confidence', copy: 'A product experience designed to make fees, status, and important decisions easier to understand.' },
  { icon: Activity, number: '03', title: 'One organised workspace', copy: 'Bring balances, payment activity, and account tools into a single, considered dashboard.' }
];

const LandingPage: React.FC<LandingPageProps> = ({ onEnter, onShowWhitepaper, onNavigate }) => (
  <div className="relative min-h-screen overflow-hidden scroll-smooth px-4 sm:px-6">
    <div className="pointer-events-none absolute inset-0 ambient-grid opacity-30" />
    <div className="pointer-events-none absolute -top-56 right-[-8rem] h-[38rem] w-[38rem] rounded-full bg-sky-400/10 blur-[130px]" />
    <div className="pointer-events-none absolute top-[38rem] left-[-15rem] h-[35rem] w-[35rem] rounded-full bg-blue-500/10 blur-[140px]" />

    <section className="relative mx-auto grid max-w-7xl items-center gap-14 pb-24 pt-36 md:pt-44 lg:grid-cols-[1.02fr_.98fr] lg:gap-10 lg:pb-32">
      <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .65 }} className="relative z-10 space-y-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-sky-200/20 bg-sky-100/[0.06] px-3.5 py-2 text-[11px] font-medium tracking-wide text-sky-100">
          <span className="h-1.5 w-1.5 rounded-full bg-sky-300 shadow-[0_0_12px_rgba(125,211,252,.9)]" />
          CURRENT BRIDGE 2.0 <span className="text-white/30">/</span> PRODUCT PREVIEW
        </div>
        <div className="space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[.28em] text-slate-400">Digital assets. A more considered experience.</p>
          <h1 className="max-w-3xl text-[2.8rem] font-semibold leading-[1.08] tracking-[-.055em] text-white sm:text-6xl lg:text-[4.35rem]">
            Move between crypto and cash with <span className="bg-gradient-to-r from-sky-200 via-blue-200 to-white bg-clip-text text-transparent">more clarity.</span>
          </h1>
          <p className="max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
            Current is shaping a simpler way to explore digital-asset conversion and ZAR payment workflows — with transparent information and a dashboard that keeps the details in view.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button onClick={onEnter} className="group inline-flex items-center justify-center gap-3 rounded-xl bg-white px-6 py-4 text-sm font-semibold text-slate-950 shadow-[0_12px_45px_rgba(148,190,255,.16)] transition hover:-translate-y-0.5 hover:bg-sky-50">
            Explore the platform <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </button>
          <button onClick={onShowWhitepaper} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.045] px-6 py-4 text-sm font-semibold text-white transition hover:border-sky-200/40 hover:bg-white/[0.08]">
            Read the overview <ArrowUpRight size={15} />
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-6 text-xs text-slate-400">
          <span className="inline-flex items-center gap-2"><Check size={14} className="text-sky-300" /> Designed for clarity</span>
          <span className="inline-flex items-center gap-2"><Check size={14} className="text-sky-300" /> Desktop and mobile</span>
          <span className="inline-flex items-center gap-2"><Check size={14} className="text-sky-300" /> Early product preview</span>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 28, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .75, delay: .12 }} className="relative mx-auto w-full max-w-[600px]">
        <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-sky-300/10 via-blue-500/5 to-transparent blur-2xl" />
        <div className="relative rounded-[2rem] border border-white/15 bg-[#101827]/90 p-3 shadow-[0_35px_100px_rgba(0,0,0,.55)] backdrop-blur-2xl sm:p-5">
          <div className="flex items-center justify-between border-b border-white/[0.08] px-2 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-sky-200/20 bg-sky-300/10 text-sky-200"><Wallet size={16}/></div>
              <div><p className="text-sm font-semibold text-white">Current overview</p><p className="text-[10px] tracking-wide text-slate-500">INTERFACE PREVIEW</p></div>
            </div>
            <span className="rounded-full border border-amber-300/20 bg-amber-300/[0.08] px-2.5 py-1 text-[10px] font-medium text-amber-200">Demo data</span>
          </div>
          <div className="grid grid-cols-2 gap-3 py-4">
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4">
              <p className="text-[10px] uppercase tracking-[.16em] text-slate-500">Portfolio value</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-white">R 84,250<span className="text-slate-400">.00</span></p>
              <p className="mt-1 text-[10px] text-slate-500">Illustrative balance</p>
            </div>
            <div className="rounded-2xl border border-sky-200/15 bg-sky-300/[0.06] p-4">
              <p className="text-[10px] uppercase tracking-[.16em] text-sky-100/60">Conversion route</p>
              <div className="mt-3 flex items-center gap-2 text-sm font-semibold text-white"><span className="rounded-lg bg-white/10 px-2 py-1">ETH</span><ArrowRight size={13} className="text-sky-200"/><span className="rounded-lg bg-white/10 px-2 py-1">ZAR</span></div>
              <p className="mt-2 text-[10px] text-slate-400">Preview only · Not executable</p>
            </div>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-[#0b1220] p-4 sm:p-5">
            <div className="mb-5 flex items-center justify-between">
              <div><p className="text-sm font-semibold text-white">A guided transaction</p><p className="mt-1 text-[11px] text-slate-500">Example flow · illustrative states</p></div>
              <Activity size={17} className="text-sky-200"/>
            </div>
            <div className="space-y-4">
              {[
                ['01', 'Review conversion details', 'See the route and estimated costs', true],
                ['02', 'Confirm transaction', 'Review before taking action', true],
                ['03', 'Track payout progress', 'Follow status updates in one place', false]
              ].map(([n, title, copy, complete]) => (
                <div key={n as string} className="flex items-start gap-3">
                  <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[10px] ${complete ? 'border-sky-200/30 bg-sky-300/10 text-sky-200' : 'border-white/10 bg-white/[0.03] text-slate-500'}`}>{complete ? <Check size={13}/> : n}</div>
                  <div className="flex-1 border-b border-white/[0.06] pb-3"><p className="text-xs font-medium text-slate-200">{title as string}</p><p className="mt-1 text-[10px] text-slate-500">{copy as string}</p></div>
                  <span className={`mt-1 text-[9px] uppercase tracking-wider ${complete ? 'text-sky-200' : 'text-slate-600'}`}>{complete ? 'Example' : 'Pending'}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between px-2 pb-1 text-[10px] text-slate-500"><span className="inline-flex items-center gap-2"><Lock size={11}/> Concept interface</span><span>Not connected to banking rails</span></div>
        </div>
        <div className="absolute -bottom-5 -left-2 hidden items-center gap-2 rounded-xl border border-white/15 bg-[#172337] px-4 py-3 shadow-xl sm:flex">
          <Globe2 size={15} className="text-sky-200"/><span className="text-xs text-slate-200">Built around the ZAR journey</span>
        </div>
      </motion.div>
    </section>

    <section className="relative mx-auto max-w-7xl border-y border-white/[0.08] py-7">
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
        {[['01','Understand the route'],['02','Review the details'],['03','Manage your activity'],['04','Stay in control']].map(([n,label]) => <div key={n} className="flex items-center gap-3"><span className="font-mono text-xs text-sky-200">{n}</span><span className="text-xs text-slate-400 sm:text-sm">{label}</span></div>)}
      </div>
    </section>

    <section id="features" className="relative mx-auto max-w-7xl py-24 md:py-32">
      <div className="mb-12 grid gap-5 md:grid-cols-[.8fr_1.2fr] md:items-end">
        <div><p className="mb-3 text-[10px] font-semibold uppercase tracking-[.28em] text-sky-200">The Current approach</p><h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Complex rails.<br/><span className="text-slate-400">A calmer interface.</span></h2></div>
        <p className="max-w-xl text-sm leading-7 text-slate-400 md:justify-self-end">A financial product should make the important information easier to find. Current 2.0 brings a more deliberate visual system to the core experience, from the first visit to the account workspace.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {features.map(({icon: Icon, number, title, copy}, i) => <motion.article key={number} whileHover={{y:-5}} transition={{duration:.2}} className="glass-panel glass-panel-hover rounded-3xl p-6 md:p-7">
          <div className="mb-10 flex items-center justify-between"><div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-sky-200/15 bg-sky-200/[0.07] text-sky-200"><Icon size={19}/></div><span className="font-mono text-xs text-slate-600">{number}</span></div>
          <h3 className="mb-3 text-lg font-semibold text-white">{title}</h3><p className="text-sm leading-7 text-slate-400">{copy}</p>
        </motion.article>)}
      </div>
    </section>

    <section id="security" className="relative mx-auto max-w-7xl pb-24">
      <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#17263b] via-[#111c2d] to-[#0d1422] p-7 md:p-12">
        <div className="grid gap-10 lg:grid-cols-[1fr_.8fr] lg:items-center">
          <div><p className="mb-3 text-[10px] font-semibold uppercase tracking-[.25em] text-sky-200">Trust starts with transparency</p><h2 className="max-w-xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">Security is more than a badge.</h2><p className="mt-5 max-w-xl text-sm leading-7 text-slate-300">We are building the experience with clear status, understandable controls, and honest product communication. This preview does not represent a live custody, KYC, or banking service.</p><button onClick={() => onNavigate('security')} className="mt-7 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-4 py-3 text-xs font-semibold text-white transition hover:bg-white/10">Explore security information <ChevronRight size={14}/></button></div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[['Clear product status','Know what is a preview and what is available.'],['Thoughtful account UX','Keep key account actions easy to locate.'],['Transparent communication','Avoid confusing or overstated product claims.'],['Built for responsive use','A consistent experience across screen sizes.']].map(([title,copy]) => <div key={title} className="rounded-2xl border border-white/10 bg-black/15 p-4"><ShieldCheck size={17} className="mb-3 text-sky-200"/><p className="text-xs font-semibold text-white">{title}</p><p className="mt-1.5 text-[11px] leading-5 text-slate-400">{copy}</p></div>)}
          </div>
        </div>
      </div>
    </section>

    <section id="protocol" className="relative mx-auto max-w-7xl pb-28">
      <div className="flex flex-col items-start justify-between gap-8 rounded-[2rem] border border-sky-200/15 bg-sky-200/[0.045] p-8 md:flex-row md:items-center md:p-12">
        <div><p className="mb-3 text-[10px] font-semibold uppercase tracking-[.25em] text-sky-200">Current Bridge 2.0</p><h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">A better bridge begins with a better experience.</h2><p className="mt-4 max-w-xl text-sm leading-7 text-slate-400">Explore the product preview and see how the workspace is taking shape.</p></div>
        <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto"><button onClick={onEnter} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-4 text-sm font-semibold text-slate-950 transition hover:bg-sky-50">Explore Current <ArrowRight size={15}/></button><button onClick={onShowWhitepaper} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-6 py-3 text-xs font-semibold text-slate-200 hover:bg-white/[0.06]">Read product overview</button></div>
      </div>
    </section>
  </div>
);

export default LandingPage;
