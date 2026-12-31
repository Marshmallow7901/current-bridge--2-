
import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowUpRight,
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Info,
  Landmark,
  Loader2,
  ShieldCheck,
  Wallet,
  X,
  Bitcoin,
  Coins,
} from 'lucide-react';
import type { AssetType, AssetBalance, User, Transaction } from '../types';

interface AssetsViewProps {
  prices: Record<AssetType, number>;
  balances: AssetBalance[];
  user: User | null;
  onTransaction: (tx: Transaction) => void;
}

type ModalType = 'none' | 'deposit' | 'withdraw';
type DepositStep = 'details' | 'address';
type WithdrawStep = 'form' | 'processing' | 'complete';

const ASSET_OPTIONS: AssetType[] = ['ETH', 'BTC', 'SOL', 'USDC'];

const currency = (value: number) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);

const number = (value: number, maximumFractionDigits = 6) =>
  new Intl.NumberFormat('en-ZA', {
    maximumFractionDigits,
  }).format(Number.isFinite(value) ? value : 0);

const assetIcons: Record<string, string> = {
  BTC: '₿',
  ETH: 'Ξ',
  SOL: '◎',
  USDC: '$',
  ZAR: 'R',
};

const assetDescriptions: Record<string, string> = {
  BTC: 'Bitcoin',
  ETH: 'Ethereum',
  SOL: 'Solana',
  USDC: 'USD Coin',
  ZAR: 'South African Rand',
};

const AssetsView: React.FC<AssetsViewProps> = ({
  prices,
  balances,
  user,
  onTransaction,
}) => {
  const [modal, setModal] = useState<ModalType>('none');
  const [depositStep, setDepositStep] = useState<DepositStep>('details');
  const [withdrawStep, setWithdrawStep] = useState<WithdrawStep>('form');

  const [depositAsset, setDepositAsset] = useState<AssetType>('ETH');
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');

  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const assets = useMemo(
    () =>
      balances.map((asset) => {
        const livePrice = prices[asset.symbol];

        const unitPrice =
          typeof livePrice === 'number' && livePrice > 0
            ? livePrice
            : asset.balance > 0
              ? asset.valueZar / asset.balance
              : 0;

        return {
          ...asset,
          valueZar: asset.balance * unitPrice,
        };
      }),
    [balances, prices]
  );

  const totalBalance = assets.reduce(
    (sum, asset) => sum + asset.valueZar,
    0
  );

  const zarBalance =
    assets.find((asset) => asset.symbol === 'ZAR')?.balance ?? 0;

  const parsedDepositAmount = Number(depositAmount);
  const parsedWithdrawAmount = Number(withdrawAmount);

  const depositInvalid =
    !depositAmount ||
    !Number.isFinite(parsedDepositAmount) ||
    parsedDepositAmount <= 0;

  const withdrawInvalid =
    !withdrawAmount ||
    !Number.isFinite(parsedWithdrawAmount) ||
    parsedWithdrawAmount <= 0 ||
    parsedWithdrawAmount > zarBalance;

  const positiveAssets = assets.filter((asset) => asset.valueZar > 0);

  const largestAsset = positiveAssets.reduce(
    (largest, asset) =>
      asset.valueZar > (largest?.valueZar ?? 0) ? asset : largest,
    positiveAssets[0]
  );

  const notify = (message: string) => {
    setNotice(message);
  };

  const openDeposit = () => {
    setDepositStep('details');
    setDepositAmount('');
    setModal('deposit');
  };

  const openWithdraw = () => {
    setWithdrawStep('form');
    setWithdrawAmount('');
    setModal('withdraw');
  };

  const closeModal = () => {
    if (busy) return;

    setModal('none');
    setDepositStep('details');
    setWithdrawStep('form');
    setDepositAmount('');
    setWithdrawAmount('');
    setCopied(false);
  };

  const copyAddress = async () => {
    if (!user?.internalWallet) {
      notify('No wallet address is available for this account.');
      return;
    }

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }

      await navigator.clipboard.writeText(user.internalWallet);
      setCopied(true);
      notify('Wallet address copied.');

      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      notify('Clipboard access is unavailable in this browser.');
    }
  };

  const recordDemoDeposit = () => {
    if (depositInvalid || busy) return;

    setBusy(true);

    window.setTimeout(() => {
      onTransaction({
        id: `demo-${Date.now()}`,
        asset: depositAsset,
        type: 'Deposit',
        amountCrypto: parsedDepositAmount,
        amountZar:
          parsedDepositAmount * (prices[depositAsset] || 0),
        status: 'Processing',
        timestamp: new Date().toLocaleString('en-ZA'),
        txHash: 'Demo transaction — no network transfer',
        merchant: 'Current product preview',
      });

      setBusy(false);
      setModal('none');
      setDepositStep('details');
      setDepositAmount('');

      notify('Demo deposit added to activity. No funds were transferred.');
    }, 650);
  };

  const recordDemoWithdrawal = () => {
    if (
      withdrawInvalid ||
      user?.kycStatus !== 'verified' ||
      busy
    ) {
      return;
    }

    setBusy(true);
    setWithdrawStep('processing');

    window.setTimeout(() => {
      onTransaction({
        id: `demo-${Date.now()}`,
        asset: 'ZAR',
        type: 'External Transfer',
        amountZar: parsedWithdrawAmount,
        status: 'Processing',
        timestamp: new Date().toLocaleString('en-ZA'),
        txHash: 'Demo transaction — no bank transfer',
        merchant: 'Current product preview',
        recipientAccount: 'Not connected',
      });

      setBusy(false);
      setWithdrawStep('complete');
    }, 800);
  };

  const getAssetPercentage = (value: number) => {
    if (totalBalance <= 0) return 0;
    return (value / totalBalance) * 100;
  };

  const getAssetIcon = (symbol: string) => {
    if (symbol === 'BTC') return <Bitcoin size={22} />;
    if (symbol === 'ETH') return <Coins size={22} />;

    return (
      <span className="text-lg font-bold">
        {assetIcons[symbol] || symbol.slice(0, 1)}
      </span>
    );
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7 pb-8 text-slate-900">

      {/* PAGE HEADER */}
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600">
            <Wallet size={15} />
            Portfolio
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Your assets
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Your money and digital assets, all in one place.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex">
          <button
            type="button"
            onClick={openDeposit}
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <ArrowDownToLine size={17} />
            Add funds
          </button>

          <button
            type="button"
            onClick={openWithdraw}
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowUpFromLine size={17} />
            Withdraw
          </button>
        </div>
      </header>

      {/* ACCOUNT BALANCE */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <Wallet size={17} className="text-blue-600" />
              Total portfolio value
            </div>

            <p className="mt-3 break-words text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
              {currency(totalBalance)}
            </p>

            <p className="mt-2 text-xs text-slate-400">
              Estimated value using currently available prices.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Portfolio overview
              </span>

              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                {assets.length} asset types
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:w-[390px] lg:shrink-0">
            <div className="rounded-2xl bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <Landmark size={15} />
                Cash balance
              </div>

              <p className="mt-3 break-words text-lg font-bold text-slate-900 sm:text-xl">
                {currency(zarBalance)}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                South African Rand
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <ShieldCheck size={15} />
                Largest holding
              </div>

              <p className="mt-3 text-lg font-bold text-slate-900 sm:text-xl">
                {largestAsset?.symbol || '—'}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                {largestAsset
                  ? currency(largestAsset.valueZar)
                  : 'No holdings available'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PORTFOLIO ALLOCATION */}
      {totalBalance > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-slate-900">
                Portfolio allocation
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                How your portfolio is distributed.
              </p>
            </div>

            <span className="text-xs font-medium text-slate-400">
              {positiveAssets.length} active holdings
            </span>
          </div>

          <div className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            {positiveAssets.map((asset) => (
              <div
                key={asset.id}
                title={`${asset.symbol}: ${number(
                  getAssetPercentage(asset.valueZar),
                  1
                )}%`}
                style={{
                  width: `${getAssetPercentage(asset.valueZar)}%`,
                  backgroundColor: asset.color,
                }}
                className="h-full transition-all"
              />
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
            {positiveAssets.map((asset) => (
              <div key={asset.id} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: asset.color }}
                />

                <span className="text-xs font-semibold text-slate-700">
                  {asset.symbol}
                </span>

                <span className="text-xs text-slate-400">
                  {number(getAssetPercentage(asset.valueZar), 1)}%
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* HOLDINGS */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Your holdings
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              A breakdown of your available assets.
            </p>
          </div>

          <span className="text-xs font-medium text-slate-400">
            {assets.length} assets
          </span>
        </div>

        {assets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Wallet size={30} className="mx-auto text-slate-300" />

            <p className="mt-3 font-semibold text-slate-800">
              No assets available
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Your balances will appear here when available.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {assets.map((asset, index) => (
              <motion.article
                key={asset.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.04, 0.2) }}
                className={`flex flex-wrap items-center justify-between gap-4 p-4 transition hover:bg-slate-50 sm:p-5 ${
                  index !== assets.length - 1
                    ? 'border-b border-slate-100'
                    : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                    style={{
                      color: asset.color,
                      backgroundColor: `${asset.color}16`,
                    }}
                  >
                    {getAssetIcon(asset.symbol)}
                  </span>

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-slate-900">
                      {asset.name}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {asset.symbol}
                      {assetDescriptions[asset.symbol]
                        ? ` · ${assetDescriptions[asset.symbol]}`
                        : ''}
                    </p>
                  </div>
                </div>

                <div className="ml-auto text-right">
                  <p className="text-sm font-bold text-slate-900 sm:text-base">
                    {currency(asset.valueZar)}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {number(asset.balance)} {asset.symbol}
                  </p>
                </div>

                <div className="hidden min-w-20 text-right sm:block">
                  <span
                    className={`text-xs font-semibold ${
                      asset.change24h > 0
                        ? 'text-emerald-600'
                        : asset.change24h < 0
                          ? 'text-rose-600'
                          : 'text-slate-400'
                    }`}
                  >
                    {asset.change24h > 0 ? '+' : ''}
                    {number(asset.change24h, 2)}%
                  </span>

                  <p className="mt-1 text-[11px] text-slate-400">
                    24 hours
                  </p>
                </div>

                <div className="hidden min-w-16 text-right sm:block">
                  <p className="text-xs font-semibold text-slate-700">
                    {number(getAssetPercentage(asset.valueZar), 1)}%
                  </p>

                  <p className="mt-1 text-[11px] text-slate-400">
                    Portfolio
                  </p>
                </div>

                <div className="w-full sm:hidden">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Portfolio share</span>
                    <span className="font-semibold text-slate-600">
                      {number(getAssetPercentage(asset.valueZar), 1)}%
                    </span>
                  </div>

                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${getAssetPercentage(asset.valueZar)}%`,
                        backgroundColor: asset.color,
                      }}
                    />
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>

      {/* DEMO INFORMATION */}
      <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
        <Info size={17} className="mt-0.5 shrink-0 text-blue-600" />

        <div>
          <p className="text-sm font-semibold text-slate-800">
            About your portfolio
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-600">
            Current is currently displaying sample balances and simulated
            prices. This preview is not connected to a live wallet,
            exchange, blockchain or bank account.
          </p>
        </div>
      </div>

      {/* DEPOSIT / WITHDRAW MODAL */}
      <AnimatePresence>
        {modal !== 'none' && (
          <div className="fixed inset-0 z-[110] flex items-end justify-center sm:items-center sm:p-4">
            <motion.button
              type="button"
              aria-label="Close dialog"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="absolute inset-0 cursor-default bg-slate-950/40 backdrop-blur-sm"
            />

            <motion.section
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.98 }}
              className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-7"
            >
              {/* MODAL HEADER */}
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    {modal === 'deposit' ? 'Add funds' : 'Withdraw'}
                  </p>

                  <h2 className="mt-2 text-2xl font-bold text-slate-900">
                    {modal === 'deposit'
                      ? 'Add funds'
                      : 'Withdraw to your bank'}
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Product preview · No real transfer will take place
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={busy}
                  className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-40"
                  aria-label="Close"
                >
                  <X size={19} />
                </button>
              </div>

              {/* DEPOSIT */}
              {modal === 'deposit' ? (
                <div className="space-y-5">
                  {depositStep === 'details' ? (
                    <>
                      <div>
                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                          Choose an asset
                        </label>

                        <div className="relative">
                          <select
                            value={depositAsset}
                            onChange={(event) =>
                              setDepositAsset(event.target.value as AssetType)
                            }
                            className="min-h-12 w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 pr-10 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500"
                          >
                            {ASSET_OPTIONS.map((asset) => (
                              <option key={asset} value={asset}>
                                {asset}
                              </option>
                            ))}
                          </select>

                          <ChevronDown
                            size={16}
                            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                          Amount to deposit
                        </label>

                        <div className="flex items-center rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-blue-500">
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={depositAmount}
                            onChange={(event) =>
                              setDepositAmount(event.target.value)
                            }
                            placeholder="0.00"
                            className="min-h-14 w-full bg-transparent text-2xl font-bold text-slate-900 outline-none placeholder:text-slate-300"
                          />

                          <span className="text-sm font-semibold text-slate-500">
                            {depositAsset}
                          </span>
                        </div>
                      </div>

                      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                        <div className="flex items-start gap-2">
                          <AlertCircle
                            size={16}
                            className="mt-0.5 shrink-0 text-amber-600"
                          />

                          <p className="text-xs leading-5 text-amber-800">
                            This preview does not generate a verified
                            blockchain deposit address. Do not send real
                            cryptocurrency to a displayed test address.
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setDepositStep('address')}
                        disabled={depositInvalid}
                        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Continue
                        <ArrowUpRight size={16} />
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                        <div className="flex items-center gap-2 text-sm font-semibold text-amber-800">
                          <AlertCircle size={16} />
                          Demo wallet information
                        </div>

                        <p className="mt-2 text-xs leading-5 text-amber-700">
                          This is account information for preview purposes
                          only. It is not a verified live deposit address.
                        </p>
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                          Account wallet
                        </label>

                        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                          <span className="min-w-0 flex-1 truncate font-mono text-xs text-slate-700">
                            {user?.internalWallet ||
                              'Wallet address not available'}
                          </span>

                          <button
                            type="button"
                            onClick={copyAddress}
                            disabled={!user?.internalWallet}
                            className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50 disabled:opacity-40"
                            aria-label="Copy wallet address"
                          >
                            {copied ? (
                              <Check size={16} />
                            ) : (
                              <Copy size={16} />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setDepositStep('details')}
                          className="min-h-12 flex-1 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          Back
                        </button>

                        <button
                          type="button"
                          onClick={recordDemoDeposit}
                          disabled={busy || depositInvalid}
                          className="min-h-12 flex-[1.5] rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                        >
                          {busy ? (
                            <span className="flex items-center justify-center gap-2">
                              <Loader2 size={16} className="animate-spin" />
                              Recording...
                            </span>
                          ) : (
                            'Add demo activity'
                          )}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                /* WITHDRAW */
                <div className="space-y-5">
                  {user?.kycStatus !== 'verified' ? (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                      <div className="flex items-center gap-2 font-semibold text-amber-800">
                        <ShieldCheck size={18} />
                        Verification required
                      </div>

                      <p className="mt-2 text-sm leading-6 text-amber-800/80">
                        Bank withdrawals are unavailable until your
                        identity has been verified through a connected
                        verification provider.
                      </p>
                    </div>
                  ) : withdrawStep === 'complete' ? (
                    <div className="py-8 text-center">
                      <CheckCircle2
                        size={44}
                        className="mx-auto text-emerald-600"
                      />

                      <h3 className="mt-4 text-xl font-bold text-slate-900">
                        Demo activity recorded
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-500">
                        No money was sent and your balance has not changed.
                      </p>

                      <button
                        type="button"
                        onClick={closeModal}
                        className="mt-6 min-h-12 w-full rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700"
                      >
                        Done
                      </button>
                    </div>
                  ) : withdrawStep === 'processing' ? (
                    <div className="py-10 text-center">
                      <Loader2
                        size={40}
                        className="mx-auto animate-spin text-blue-600"
                      />

                      <h3 className="mt-4 text-lg font-bold text-slate-900">
                        Recording preview activity
                      </h3>

                      <p className="mt-2 text-xs text-slate-500">
                        This does not connect to a bank or move funds.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="rounded-xl bg-slate-50 p-4">
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                          <Landmark size={15} />
                          Available ZAR balance
                        </div>

                        <p className="mt-2 text-2xl font-bold text-slate-900">
                          {currency(zarBalance)}
                        </p>
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                          Amount to withdraw
                        </label>

                        <div className="flex items-center rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-blue-500">
                          <span className="text-lg font-semibold text-slate-500">
                            R
                          </span>

                          <input
                            type="number"
                            min="0"
                            max={zarBalance}
                            step="0.01"
                            value={withdrawAmount}
                            onChange={(event) =>
                              setWithdrawAmount(event.target.value)
                            }
                            placeholder="0.00"
                            className="min-h-14 w-full bg-transparent px-3 text-2xl font-bold text-slate-900 outline-none placeholder:text-slate-300"
                          />
                        </div>

                        {withdrawAmount &&
                          parsedWithdrawAmount > zarBalance && (
                            <p className="mt-2 text-xs text-rose-600">
                              This amount exceeds your available ZAR balance.
                            </p>
                          )}
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                          <ShieldCheck size={15} />
                          Withdrawal eligibility
                        </div>

                        <p className="mt-2 text-xs leading-5 text-slate-500">
                          This preview checks your identity verification
                          status and available ZAR balance. A live bank
                          account connection is not available.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={recordDemoWithdrawal}
                        disabled={withdrawInvalid || busy}
                        className="min-h-12 w-full rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Record demo withdrawal
                      </button>
                    </>
                  )}
                </div>
              )}

              <p className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-4 text-[11px] leading-5 text-slate-400">
                <Info size={14} className="mt-0.5 shrink-0" />
                This is a product preview using sample data. No real
                deposits, withdrawals or bank settlements are processed.
              </p>
            </motion.section>
          </div>
        )}
      </AnimatePresence>

      {/* NOTIFICATIONS */}
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="fixed bottom-24 left-1/2 z-[120] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-medium text-slate-700 shadow-xl"
          >
            <Check
              size={15}
              className="shrink-0 text-emerald-600"
            />

            <span>{notice}</span>

            <button
              type="button"
              onClick={() => setNotice('')}
              aria-label="Dismiss notification"
              className="ml-1 text-slate-400 transition hover:text-slate-800"
            >
              <X size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AssetsView;
