import React, { useMemo } from 'react';
import { ArrowDownLeft, ArrowUpRight, Building2, CreditCard, FileText, Landmark, ShieldCheck, Users, Wallet } from 'lucide-react';
import type { AssetBalance, Transaction, User } from '../types';

interface BusinessDashboardProps {
  user: User | null;
  balances: AssetBalance[];
  transactions: Transaction[];
  onNavigate: (tab: string) => void;
}

const zar = (value: number) => new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 2 }).format(Number.isFinite(value) ? value : 0);

const BusinessDashboard: React.FC<BusinessDashboardProps> = ({ user, balances, transactions, onNavigate }) => {
  const metrics = useMemo(() => {
    const incoming = transactions.filter(tx => tx.type === 'Deposit' || tx.type === 'Bridge In').reduce((sum, tx) => sum + tx.amountZar, 0);
    const outgoing = transactions.filter(tx => ['External Transfer', 'Internal Transfer', 'Bill Payment', 'Card Payment', 'Bridge Out'].includes(tx.type)).reduce((sum, tx) => sum + tx.amountZar, 0);
    const pending = transactions.filter(tx => tx.status === 'Processing').length;
    return { incoming, outgoing, pending };
  }, [transactions]);
  const available = balances.reduce((sum, item) => sum + item.balance * (item.symbol === 'ZAR' ? 1 : item.valueZar / Math.max(item.balance, 1)), 0);
  const zarBalance = balances.find(item => item.symbol === 'ZAR')?.balance ?? 0;
  const tiles = [
    { label: 'Total account value', value: zar(available), icon: Wallet, note: 'Preview balances' },
    { label: 'Money received', value: zar(metrics.incoming), icon: ArrowDownLeft, note: 'Recorded in this demo' },
    { label: 'Money sent', value: zar(metrics.outgoing), icon: ArrowUpRight, note: 'Recorded in this demo' },
    { label: 'Pending items', value: String(metrics.pending), icon: FileText, note: 'Awaiting completion' },
  ];
  const actions = [
    { label: 'Make a payment', detail: 'Pay suppliers and beneficiaries', icon: ArrowUpRight, tab: 'Payments' },
    { label: 'View transactions', detail: 'Review account activity', icon: FileText, tab: 'Activity' },
    { label: 'Manage team', detail: 'Team access setup preview', icon: Users, tab: 'Settings' },
    { label: 'Account details', detail: 'Business profile and verification', icon: ShieldCheck, tab: 'Settings' },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-300"><Building2 size={15}/> Business workspace</p>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{user?.businessName || user?.name || 'Your business'}</h1>
          <p className="mt-2 text-sm text-slate-400">A clear overview of your business account and activity.</p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/[0.07] px-3 py-2 text-xs font-medium text-amber-100"><span className="h-2 w-2 rounded-full bg-amber-300"/> Preview workspace · Demo data</span>
      </header>

      <section className="relative overflow-hidden rounded-3xl border border-emerald-300/20 bg-[radial-gradient(circle_at_90%_0%,rgba(0,230,160,.18),transparent_35%),linear-gradient(135deg,#10283a,#091523_65%,#07111e)] p-6 sm:p-8">
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-300">Available business balance</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">{zar(zarBalance)}</p>
            <p className="mt-2 text-xs text-slate-400">ZAR balance shown from this local preview account.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => onNavigate('Assets')} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-400 px-4 text-sm font-bold text-[#06131e] transition hover:bg-emerald-300"><Wallet size={16}/> Add funds</button>
            <button onClick={() => onNavigate('Payments')} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 text-sm font-semibold text-white transition hover:bg-white/10"><ArrowUpRight size={16}/> Make payment</button>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map(({label,value,icon:Icon,note}) => <article key={label} className="rounded-2xl border border-white/[0.08] bg-[#101d2c] p-5 shadow-lg shadow-black/10">
          <div className="flex items-center justify-between"><p className="text-sm text-slate-400">{label}</p><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300"><Icon size={19}/></span></div>
          <p className="mt-4 text-xl font-bold tracking-tight text-white">{value}</p><p className="mt-1 text-xs text-slate-500">{note}</p>
        </article>)}
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.3fr_.7fr]">
        <article className="rounded-2xl border border-white/[0.08] bg-[#101d2c] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold text-white">Recent business activity</h2><p className="mt-1 text-xs text-slate-500">Latest entries in your local demo ledger.</p></div><button onClick={() => onNavigate('Activity')} className="text-xs font-semibold text-emerald-300 hover:text-emerald-200">View all</button></div>
          {transactions.length ? <div className="mt-4 divide-y divide-white/[0.06]">{transactions.slice(0,5).map(tx => <div key={tx.id} className="flex items-center gap-3 py-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] text-slate-300">{tx.type === 'Deposit' || tx.type === 'Bridge In' ? <ArrowDownLeft size={18}/> : <ArrowUpRight size={18}/>}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-white">{tx.merchant || tx.type}</p><p className="mt-1 text-xs text-slate-500">{new Date(tx.timestamp).toLocaleString('en-ZA')} · {tx.status}</p></div><p className="text-sm font-semibold text-white">{zar(tx.amountZar)}</p></div>)}</div> : <div className="mt-5 rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-500">No transactions have been recorded yet.</div>}
        </article>
        <article className="rounded-2xl border border-white/[0.08] bg-[#101d2c] p-5 sm:p-6">
          <h2 className="font-semibold text-white">Business tools</h2><p className="mt-1 text-xs text-slate-500">Shortcuts to your daily tasks.</p>
          <div className="mt-4 space-y-2">{actions.map(({label,detail,icon:Icon,tab}) => <button key={label} onClick={() => onNavigate(tab)} className="flex w-full items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3 text-left transition hover:border-emerald-300/20 hover:bg-emerald-300/[0.04]"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300"><Icon size={18}/></span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-white">{label}</span><span className="mt-0.5 block text-xs text-slate-500">{detail}</span></span></button>)}</div>
          <div className="mt-4 rounded-xl border border-cyan-300/10 bg-cyan-300/[0.04] p-3"><div className="flex items-center gap-2 text-sm font-semibold text-cyan-200"><Landmark size={16}/> Business account</div><p className="mt-1 text-xs leading-5 text-slate-400">Business verification and connected banking services are not active in this preview.</p></div>
        </article>
      </section>
      <p className="text-xs leading-5 text-slate-500">Preview only: balances, activity, team tools and payment actions are local demonstration data. No real funds are held, moved or settled.</p>
    </div>
  );
};

export default BusinessDashboard;
