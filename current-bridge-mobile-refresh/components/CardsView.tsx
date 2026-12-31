
import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  ChevronRight,
  CreditCard,
  Eye,
  EyeOff,
  Globe2,
  Lock,
  LockKeyhole,
  Plus,
  ShieldCheck,
  Smartphone,
  Snowflake,
  Unlock,
  Wallet,
  ArrowUpRight,
} from 'lucide-react';
import { VIRTUAL_CARDS } from '../constants';

const formatZar = (amount: number) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 2,
  }).format(amount);

type SecurityKey = 'online' | 'contactless' | 'international';

const CardsView: React.FC = () => {
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [cards, setCards] = useState(() =>
    VIRTUAL_CARDS.map((card) => ({ ...card }))
  );
  const [showCardNumber, setShowCardNumber] = useState(false);
  const [securitySettings, setSecuritySettings] = useState({
    online: true,
    contactless: true,
    international: false,
  });
  const [notice, setNotice] = useState('');

  const activeCard = cards[activeCardIndex] ?? cards[0];

  const totalAvailable = useMemo(
    () => cards.reduce((sum, card) => sum + card.balanceZar, 0),
    [cards]
  );

  const activeCards = cards.filter(
    (card) => card.status === 'Active'
  ).length;

  const notify = (message: string) => {
    setNotice(message);
  };

  const toggleFreeze = () => {
    if (!activeCard) return;

    const wasActive = activeCard.status === 'Active';

    setCards((current) =>
      current.map((card, index) =>
        index === activeCardIndex
          ? {
              ...card,
              status: wasActive ? ('Frozen' as const) : ('Active' as const),
            }
          : card
      )
    );

    notify(
      wasActive
        ? 'Card frozen in this preview.'
        : 'Card unfrozen in this preview.'
    );
  };

  const toggleSetting = (key: SecurityKey) => {
    setSecuritySettings((current) => ({
      ...current,
      [key]: !current[key],
    }));

    notify('Security preference updated in this preview.');
  };

  const cardBackground = (color: string) => {
    switch (color) {
      case 'green':
        return 'from-emerald-950 via-emerald-900 to-slate-950';
      case 'midnight':
        return 'from-slate-700 via-slate-900 to-slate-950';
      default:
        return 'from-cyan-950 via-slate-900 to-slate-950';
    }
  };

  if (!activeCard) {
    return (
      <div className="mx-auto max-w-6xl rounded-3xl border border-white/10 bg-slate-900/70 p-10 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-300">
          <CreditCard size={30} />
        </div>
        <h2 className="mt-5 text-xl font-bold text-white">
          No cards available
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">
          Your cards will appear here once card issuing has been connected
          to your account.
        </p>
        <button
          type="button"
          onClick={() =>
            notify('Card issuing is not connected in this preview.')
          }
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-cyan-300 px-5 text-sm font-bold text-slate-950 transition hover:bg-cyan-200"
        >
          <Plus size={17} />
          Request a card
        </button>
      </div>
    );
  }

  const securityOptions = [
    {
      key: 'online' as const,
      label: 'Online payments',
      description: 'Payments on websites and apps',
      Icon: Globe2,
    },
    {
      key: 'contactless' as const,
      label: 'Contactless payments',
      description: 'Tap to pay in-store',
      Icon: Smartphone,
    },
    {
      key: 'international' as const,
      label: 'International payments',
      description: 'Payments outside South Africa',
      Icon: Globe2,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-8">

      {/* PAGE HEADER */}
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-300">
            <CreditCard size={15} />
            Card management
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Your cards
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
            Manage your cards, monitor available funds and control how
            your cards can be used.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            notify('Card issuing is not connected in this product preview.')
          }
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-cyan-300 px-5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:bg-cyan-200"
        >
          <Plus size={17} />
          Request a card
        </button>
      </header>

      {/* ACCOUNT SUMMARY */}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.08] bg-slate-900/60 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <CreditCard size={17} className="text-cyan-300" />
              Total cards
            </div>
            <ArrowUpRight size={16} className="text-slate-600" />
          </div>
          <p className="mt-4 text-3xl font-bold tracking-tight text-white">
            {cards.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {activeCards} currently active
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-slate-900/60 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Wallet size={17} className="text-cyan-300" />
              Available balance
            </div>
            <ArrowUpRight size={16} className="text-slate-600" />
          </div>
          <p className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {formatZar(totalAvailable)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Combined card balances
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-slate-900/60 p-5 sm:col-span-2 xl:col-span-1">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <ShieldCheck size={17} className="text-emerald-300" />
            Security status
          </div>
          <div className="mt-4 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <p className="text-xl font-bold text-white">Protection enabled</p>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Preview security controls available
          </p>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,.8fr)]">

        {/* CARD LIST AND DETAILS */}
        <section className="min-w-0 space-y-5">

          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">
                Your cards
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Select a card to view its settings.
              </p>
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-400">
              {cards.length} cards
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {cards.map((card, index) => {
              const selected = index === activeCardIndex;

              return (
                <motion.button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    setActiveCardIndex(index);
                    setShowCardNumber(false);
                  }}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.99 }}
                  aria-pressed={selected}
                  className={`relative min-h-[220px] overflow-hidden rounded-3xl border bg-gradient-to-br p-5 text-left shadow-xl transition ${
                    cardBackground(card.color)
                  } ${
                    selected
                      ? 'border-cyan-300/60 ring-2 ring-cyan-300/15'
                      : 'border-white/10 opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-cyan-300/[0.08] blur-3xl" />
                  <div className="pointer-events-none absolute -bottom-24 -left-16 h-48 w-48 rounded-full bg-blue-400/[0.08] blur-3xl" />

                  <div className="relative flex h-full flex-col justify-between gap-8">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white">
                          <CreditCard size={17} />
                        </span>
                        <div>
                          <p className="text-sm font-bold tracking-[0.15em] text-white">
                            CURRENT
                          </p>
                          <p className="text-[9px] uppercase tracking-[0.2em] text-white/45">
                            Banking
                          </p>
                        </div>
                      </div>

                      <span className="rounded-full border border-white/15 bg-black/15 px-3 py-1 text-[10px] font-semibold text-white/80">
                        {card.type}
                      </span>
                    </div>

                    <div>
                      <p className="font-mono text-lg tracking-[0.16em] text-white">
                        •••• •••• •••• {card.last4}
                      </p>

                      <div className="mt-4 flex items-end justify-between">
                        <div>
                          <p className="text-[9px] uppercase tracking-wider text-white/45">
                            Expiry date
                          </p>
                          <p className="mt-1 text-xs font-semibold text-white/85">
                            {card.expiry}
                          </p>
                        </div>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                            card.status === 'Active'
                              ? 'bg-emerald-300/15 text-emerald-100'
                              : 'bg-amber-300/15 text-amber-100'
                          }`}
                        >
                          {card.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-end justify-between border-t border-white/10 pt-3">
                      <div>
                        <p className="text-[10px] text-white/50">
                          Available balance
                        </p>
                        <p className="mt-1 text-lg font-bold text-white">
                          {formatZar(card.balanceZar)}
                        </p>
                      </div>

                      <span className="text-xs font-semibold text-white/50">
                        {selected ? 'Selected' : 'Manage'}{' '}
                        <ChevronRight
                          size={13}
                          className="ml-1 inline"
                        />
                      </span>
                    </div>
                  </div>

                  {selected && (
                    <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-cyan-300 text-slate-950">
                      <Check size={12} />
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* SELECTED CARD */}
          <div className="rounded-3xl border border-white/[0.08] bg-slate-900/60 p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Selected card
                </p>
                <h3 className="mt-2 text-lg font-bold text-white">
                  {activeCard.type} card
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Ending in {activeCard.last4}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCardNumber((value) => !value)}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-white/10 px-4 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.05]"
              >
                {showCardNumber ? (
                  <>
                    <EyeOff size={15} />
                    Hide details
                  </>
                ) : (
                  <>
                    <Eye size={15} />
                    View details
                  </>
                )}
              </button>
            </div>

            <AnimatePresence>
              {showCardNumber && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-5 rounded-2xl border border-amber-300/15 bg-amber-300/[0.05] p-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle
                        size={17}
                        className="mt-0.5 shrink-0 text-amber-300"
                      />
                      <div>
                        <p className="text-sm font-semibold text-amber-100">
                          Card details unavailable
                        </p>
                        <p className="mt-1 text-xs leading-5 text-slate-400">
                          Full card numbers and security codes are not
                          available in this preview. Sensitive card
                          credentials should only be retrieved through
                          a secure card-provider integration.
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-5 flex flex-col justify-between gap-4 border-t border-white/[0.07] pt-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <LockKeyhole size={15} />
                Card controls are preview-only
              </div>

              <button
                type="button"
                onClick={toggleFreeze}
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-semibold transition ${
                  activeCard.status === 'Active'
                    ? 'border-amber-300/20 bg-amber-300/[0.07] text-amber-100 hover:bg-amber-300/[0.12]'
                    : 'border-emerald-300/20 bg-emerald-300/[0.07] text-emerald-100 hover:bg-emerald-300/[0.12]'
                }`}
              >
                {activeCard.status === 'Active' ? (
                  <>
                    <Snowflake size={16} />
                    Freeze card
                  </>
                ) : (
                  <>
                    <Unlock size={16} />
                    Unfreeze card
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* SECURITY SETTINGS */}
        <aside className="space-y-5">
          <div className="rounded-3xl border border-white/[0.08] bg-slate-900/60 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-300/10 text-cyan-200">
                <ShieldCheck size={20} />
              </span>
              <div>
                <h2 className="font-bold text-white">
                  Card security
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Control card usage preferences
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {securityOptions.map(
                ({ key, label, description, Icon }) => (
                  <div
                    key={key}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-slate-400">
                        <Icon size={17} />
                      </span>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-200">
                          {label}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {description}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={securitySettings[key]}
                      aria-label={label}
                      onClick={() => toggleSetting(key)}
                      className={`relative h-6 w-11 shrink-0 rounded-full p-1 transition ${
                        securitySettings[key]
                          ? 'bg-cyan-300'
                          : 'bg-slate-700'
                      }`}
                    >
                      <span
                        className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                          securitySettings[key]
                            ? 'translate-x-5'
                            : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                )
              )}
            </div>

            <div className="mt-5 flex items-start gap-2 rounded-xl bg-amber-300/[0.05] p-3">
              <AlertCircle
                size={15}
                className="mt-0.5 shrink-0 text-amber-300"
              />
              <p className="text-[11px] leading-5 text-slate-400">
                These settings demonstrate the interface. They do not
                change a live card or payment network setting.
              </p>
            </div>
          </div>

          {/* SECURITY INFORMATION */}
          <div className="rounded-3xl border border-cyan-300/15 bg-gradient-to-br from-cyan-300/[0.08] to-slate-900/70 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-300/10 text-cyan-200">
                <Lock size={18} />
              </span>
              <h3 className="font-bold text-white">
                Keep your card safe
              </h3>
            </div>

            <p className="mt-3 text-xs leading-6 text-slate-400">
              Never share your PIN, password or one-time password.
              Only use trusted payment channels and contact support
              if you notice suspicious activity.
            </p>

            <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-cyan-200">
              <ShieldCheck size={15} />
              Security first
            </div>
          </div>
        </aside>
      </div>

      {/* NOTIFICATION */}
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-24 left-1/2 z-[120] flex max-w-[calc(100vw-32px)] -translate-x-1/2 items-center gap-3 rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-xs font-medium text-slate-200 shadow-2xl"
          >
            <Check
              size={16}
              className="shrink-0 text-emerald-300"
            />
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice('')}
              aria-label="Dismiss notification"
              className="ml-1 text-lg leading-none text-slate-500 hover:text-white"
            >
              ×
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CardsView;
