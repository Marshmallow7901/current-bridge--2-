import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  ArrowUpRight,
  Check,
  CheckCircle2,
  CircleHelp,
  Clock3,
  CreditCard,
  Eye,
  EyeOff,
  Landmark,
  Plus,
  Send,
  ShieldCheck,
  Wallet
} from 'lucide-react';
import { VIRTUAL_CARDS } from '../constants';
import { AssetBalance, AssetType, Transaction, User } from '../types';

interface DashboardOverviewProps {
  user: User | null;
  balances: AssetBalance[];
  prices: Record<AssetType, number>;
  transactions: Transaction[];
  onNavigate: (target: string) => void;
}

const formatZar = (amount: number, decimals = 2) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(amount);

const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  user,
  balances,
  prices,
  transactions,
  onNavigate
}) => {
  const [balanceVisible, setBalanceVisible] = useState(true);
  const isVerified = user?.kycStatus === 'verified' || user?.kycStatus === 'business_verified';
  const card = VIRTUAL_CARDS.find((item) => item.status === 'Active') ?? VIRTUAL_CARDS[0];
  const portfolioValue = balances.reduce(
    (total, asset) => total + asset.balance * (prices[asset.symbol] || 0),
    0
  );
  const recentTransactions = transactions.slice(0, 3);

  const chartData = useMemo(() => {
    const factors = [0.889, 0.918, 0.909, 0.946, 0.941, 0.967, 0.972, 0.956, 0.984, 0.978, 0.997, 1];
    const today = new Date();
    return factors.map((factor, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (factors.length - index - 1) * 2.5);
      return {
        date: date.toLocaleDateString('en-ZA', { day: '2-digit', month: 'short' }),
        value: portfolioValue * factor
      };
    });
  }, [portfolioValue]);

  const greeting = new Date().getHours() < 12
    ? 'Good morning'
    : new Date().getHours() < 17
      ? 'Good afternoon'
      : 'Good evening';
  const displayName = user?.name || user?.email?.split('@')[0] || 'there';

  const quickActions = [
    { label: 'Add funds', icon: ArrowDownToLine, target: 'Assets', color: 'blue' },
    { label: 'Withdraw', icon: ArrowUpFromLine, target: 'Swap', color: 'purple' },
    { label: 'Send money', icon: Send, target: 'Payments', color: 'green' },
    { label: 'View cards', icon: CreditCard, target: 'Cards', color: 'slate' }
  ] as const;

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 lg:space-y-6">
      <section className="relative overflow-hidden rounded-[1.75rem] border border-white/[0.06] bg-[#081421] px-5 py-6 sm:px-7 lg:min-h-[185px] lg:px-9 lg:py-8">
        <div className="pointer-events-none absolute -right-20 -top-44 h-[27rem] w-[27rem] rounded-full border-[1.5rem] border-emerald-400/10 shadow-[0_0_0_5rem_rgba(0,228,164,.025),0_0_0_10rem_rgba(0,228,164,.02)]" />
        <div className="pointer-events-none absolute -right-16 top-20 h-56 w-[38rem] rotate-[-18deg] rounded-full border-[1.5rem] border-teal-400/10" />
        <div className="relative z-10 max-w-2xl">
          <p className="text-sm font-medium text-slate-400">{greeting},</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {displayName.split(' ').slice(0, -1).join(' ') || displayName}{' '}
            <span className="text-emerald-300">
              {displayName.split(' ').length > 1 ? displayName.split(' ').slice(-1) : ''}
            </span>
            <span aria-hidden="true" className="ml-2 text-2xl">👋</span>
          </h1>
          <p className="mt-2 text-sm text-slate-400 sm:text-base">
            Welcome back. Here&apos;s your portfolio at a glance.
          </p>
          <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-300/15 bg-emerald-300/[0.07] px-3 py-1.5 text-[11px] font-medium text-emerald-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            Preview account · Demo data
          </span>
        </div>
        <div className="relative z-10 mt-6 flex items-center gap-3 lg:absolute lg:right-8 lg:top-1/2 lg:mt-0 lg:-translate-y-1/2">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-300/15 bg-emerald-300/10 text-emerald-300">
            <ShieldCheck size={25} />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">{isVerified ? 'Account verified' : 'Account status'}</p>
            <p className="mt-1 text-xs text-slate-400">
              {isVerified ? 'Your account is in good standing.' : 'Complete your profile to unlock features.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('Settings')}
            className="ml-auto inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs font-medium text-slate-200 transition hover:bg-white/[0.08] lg:ml-2"
          >
            {isVerified ? 'Account details' : 'Review'} <ArrowRight size={14} />
          </button>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.9fr)_minmax(300px,.9fr)]">
        <section className="min-w-0 rounded-[1.6rem] border border-white/[0.09] bg-gradient-to-br from-[#101d2c] via-[#0b1725] to-[#07111e] p-5 shadow-[0_18px_50px_rgba(0,0,0,.2)] sm:p-6 lg:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                  <Wallet size={16} />
                </span>
                Total portfolio value
                <button
                  type="button"
                  onClick={() => setBalanceVisible((visible) => !visible)}
                  aria-label={balanceVisible ? 'Hide portfolio value' : 'Show portfolio value'}
                  className="ml-1 rounded-full p-1.5 text-slate-500 transition hover:bg-white/5 hover:text-slate-200"
                >
                  {balanceVisible ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.6rem]">
                {balanceVisible ? formatZar(portfolioValue) : 'R ••••••••'}
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm">
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                  <ArrowUpRight size={16} /> +12.5%
                </span>
                <span className="text-slate-400">illustrative change over 1 month</span>
              </p>
            </div>
            <div className="rounded-full border border-white/[0.08] bg-[#0b1725] px-3 py-1.5 text-[10px] font-medium text-slate-400">
              1M · Preview history
            </div>
          </div>

          <div className="mt-5 h-52 w-full sm:h-60 lg:h-[255px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 4, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="portfolio-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00e6a0" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#00e6a0" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148,163,184,.1)" vertical />
                <XAxis
                  dataKey="date"
                  tick={{ fill: '#8fa1b7', fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={20}
                />
                <YAxis
                  tickFormatter={(value: number) => `R ${Math.round(value / 1000)}k`}
                  tick={{ fill: '#8fa1b7', fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  width={54}
                  domain={['dataMin - 30000', 'dataMax + 15000']}
                />
                <Tooltip
                  formatter={(value) => [formatZar(Number(value)), 'Portfolio']}
                  contentStyle={{
                    background: '#0b1725',
                    border: '1px solid rgba(148,163,184,.2)',
                    borderRadius: '12px',
                    color: '#f8fafc',
                    fontSize: '12px'
                  }}
                  labelStyle={{ color: '#94a3b8', marginBottom: 4 }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#00e6a0"
                  strokeWidth={3}
                  fill="url(#portfolio-fill)"
                  activeDot={{ r: 5, fill: '#00e6a0', stroke: '#c7ffeb', strokeWidth: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-1 text-[10px] text-slate-500">
            Values use current indicative prices. The trend shown is illustrative demo data.
          </p>
        </section>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
          <section className="rounded-[1.6rem] border border-white/[0.09] bg-gradient-to-br from-[#101d2c] to-[#091421] p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${isVerified ? 'bg-emerald-400/15 text-emerald-300' : 'bg-amber-400/10 text-amber-300'}`}>
                <ShieldCheck size={22} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-semibold text-white">Account status</h2>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${isVerified ? 'bg-emerald-400/15 text-emerald-300' : 'bg-amber-300/10 text-amber-200'}`}>
                    {isVerified ? 'All good' : 'In progress'}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  {isVerified ? 'Your profile and verification are complete.' : 'Your profile is saved locally. Verification is not complete.'}
                </p>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-700/50 text-slate-300">
                  <Landmark size={17} />
                </span>
                <div>
                  <p className="text-xs font-medium text-slate-200">Identity verification</p>
                  <p className={`mt-0.5 text-xs font-semibold ${isVerified ? 'text-emerald-300' : 'text-amber-200'}`}>
                    {isVerified ? 'Verified' : 'Not verified'}
                  </p>
                </div>
              </div>
              {isVerified
                ? <CheckCircle2 size={21} className="text-emerald-300" />
                : <button type="button" onClick={() => onNavigate('Settings')} className="text-xs font-semibold text-emerald-300 hover:text-emerald-200">Review</button>}
            </div>
          </section>

          <section className="rounded-[1.6rem] border border-white/[0.09] bg-gradient-to-br from-[#101d2c] to-[#091421] p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <Plus size={18} className="text-cyan-300" />
              <h2 className="font-semibold text-white">Quick actions</h2>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {quickActions.map(({ label, icon: Icon, target, color }) => (
                <button
                  type="button"
                  key={label}
                  onClick={() => onNavigate(target)}
                  className="group flex min-h-[82px] flex-col items-center justify-center gap-2 rounded-2xl border border-white/[0.06] bg-white/[0.025] px-1.5 py-3 transition hover:-translate-y-0.5 hover:border-emerald-300/20 hover:bg-white/[0.06]"
                >
                  <span className={`flex h-9 w-9 items-center justify-center rounded-full ${
                    color === 'blue' ? 'bg-blue-500/20 text-sky-300' :
                    color === 'purple' ? 'bg-violet-500/20 text-violet-300' :
                    color === 'green' ? 'bg-emerald-400/15 text-emerald-300' :
                    'bg-slate-500/20 text-slate-200'
                  }`}>
                    <Icon size={17} />
                  </span>
                  <span className="text-center text-[10px] font-medium leading-tight text-slate-300">{label}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-[1.6rem] border border-white/[0.09] bg-gradient-to-br from-[#101d2c] to-[#091421] p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="flex items-center gap-2.5 font-semibold text-white">
              <CreditCard size={19} className="text-sky-300" /> Your cards
            </h2>
            <button type="button" onClick={() => onNavigate('Cards')} className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-white">
              View all <ArrowRight size={14} />
            </button>
          </div>
          <div className="grid gap-5 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)] sm:items-center">
            <div className="relative min-h-[155px] overflow-hidden rounded-2xl border border-emerald-300/20 bg-gradient-to-br from-[#10233a] via-[#07545b] to-[#061a2b] p-4 shadow-[0_16px_34px_rgba(0,0,0,.24)]">
              <div className="absolute -right-10 -top-20 h-52 w-52 rounded-full border-[18px] border-emerald-300/10" />
              <div className="relative flex items-center gap-2.5">
                <img src="/favicon.svg" alt="" className="h-8 w-8 rounded-lg" />
                <span className="text-sm font-semibold text-white">Current</span>
                <span className="ml-auto rounded-full bg-emerald-300/10 px-2 py-1 text-[9px] text-emerald-200">DEMO CARD</span>
              </div>
              <p className="relative mt-7 font-mono text-sm tracking-[0.18em] text-slate-200">•••• {card?.last4 || '8842'}</p>
              <div className="relative mt-3 flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-wider text-slate-400">{card?.type || 'Virtual'} · Preview</span>
                <div className="flex -space-x-2" aria-label="Card network preview">
                  <span className="h-6 w-6 rounded-full bg-red-500/90" />
                  <span className="h-6 w-6 rounded-full bg-amber-400/90" />
                </div>
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-400">Available card balance</p>
              <p className="mt-1 text-2xl font-semibold text-white">{formatZar(card?.balanceZar ?? 0)}</p>
              <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                <Check size={14} /> {card?.status ?? 'Preview'}
              </p>
              <p className="mt-2 text-[10px] text-slate-500">Illustrative card details · No card is issued</p>
            </div>
          </div>
        </section>

        <section className="rounded-[1.6rem] border border-white/[0.09] bg-gradient-to-br from-[#101d2c] to-[#091421] p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2.5 font-semibold text-white">
              <Clock3 size={19} className="text-slate-300" /> Recent activity
            </h2>
            <button type="button" onClick={() => onNavigate('Activity')} className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-white">
              View all <ArrowRight size={14} />
            </button>
          </div>
          {recentTransactions.length > 0 ? (
            <div className="divide-y divide-white/[0.07]">
              {recentTransactions.map((transaction) => {
                const incoming = transaction.type === 'Deposit' || transaction.type === 'Bridge In';
                return (
                  <div key={transaction.id} className="flex items-center gap-3 py-3 first:pt-1 last:pb-0">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${incoming ? 'bg-emerald-400/15 text-emerald-300' : 'bg-slate-600/30 text-slate-300'}`}>
                      {incoming ? <Plus size={18} /> : <CreditCard size={17} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-200">{transaction.merchant || transaction.type}</p>
                      <p className="mt-1 text-[10px] text-slate-500">{transaction.timestamp} · {transaction.status}</p>
                    </div>
                    <p className={`shrink-0 text-xs font-semibold ${incoming ? 'text-emerald-300' : 'text-slate-200'}`}>
                      {incoming ? '+' : '−'} {formatZar(transaction.amountZar)}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex min-h-[145px] flex-col items-center justify-center text-center">
              <CircleHelp size={24} className="text-slate-500" />
              <p className="mt-2 text-sm font-medium text-slate-300">No activity yet</p>
              <p className="mt-1 text-xs text-slate-500">Your demo transactions will appear here.</p>
            </div>
          )}
        </section>
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-3 text-center text-[10px] leading-5 text-slate-500">
        Current is a product preview. Balances, payment actions, cards, and account status are demo-only and do not represent real financial services.
      </div>
    </div>
  );
};

export default DashboardOverview;
