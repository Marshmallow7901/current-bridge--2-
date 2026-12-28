import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronDown, Lock, RefreshCw, ShieldCheck } from 'lucide-react';
import { AssetBalance, AssetType, Transaction } from '../types';

interface PremiumBridgeConsoleProps {
  selectedAsset: AssetType;
  onAssetChange: (asset: AssetType) => void;
  prices: Record<AssetType, number>;
  balances: AssetBalance[];
  onSubmit: (tx: Transaction) => void;
  lastUpdated: Date;
}

type FeeMode = 'source' | 'destination';
type Stage = 0 | 1 | 2 | 3;

interface DestinationState {
  bank: string;
  nickname: string;
  routingNumber: string;
  accountNumber: string;
}

const ASSETS: AssetType[] = ['BTC', 'ETH', 'SOL', 'USDC', 'CURR'];
const BANK_RAILS = ['Standard Bank', 'Absa', 'FNB', 'Nedbank', 'Capitec'];
const LOCK_DURATION_SECONDS = 30;

const StageLabel: React.FC<{ stage: Stage; activeStage: Stage; processing: boolean }> = ({ stage, activeStage, processing }) => {
  const labels = [
    'Awaiting Deposited Crypto',
    'Smart Contract Validation',
    'Fiat Liquidity Release',
    'Arrived in Bank Account'
  ];

  const descriptions = [
    'Listening for source wallet hash',
    'Running deterministic confirmation checks',
    'Pushing payout to partner banking rails',
    'Settlement posted to destination account'
  ];

  const isDone = processing && stage <= activeStage;
  const isActive = processing && stage === activeStage;

  return (
    <div className="flex items-start gap-3 py-2.5">
      <div className="relative mt-1">
        <div className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] ${isDone ? 'bg-[#10B981]' : 'bg-slate-500/60'}`} />
        {isActive && <div className="absolute inset-0 rounded-full bg-[#10B981]/35 animate-ping" />}
      </div>
      <div>
        <p className={`text-sm font-medium transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] ${isDone ? 'text-[#F8F3E8]' : 'text-slate-300'}`}>
          {labels[stage]}
        </p>
        <p className="text-xs text-slate-400">{descriptions[stage]}</p>
      </div>
    </div>
  );
};

const FeeSlasher: React.FC<{
  feeMode: FeeMode;
  setFeeMode: (mode: FeeMode) => void;
  networkFee: number;
  protocolFee: number;
  bankFee: number;
}> = ({ feeMode, setFeeMode, networkFee, protocolFee, bankFee }) => (
  <motion.div layoutId="fee-slasher" className="glass-panel glass-panel-hover rounded-3xl p-5 relative overflow-hidden">
    <div className="absolute -right-10 -top-10 w-32 h-32 bg-[var(--accent-neon)]/10 blur-[40px] pointer-events-none" />
    <p className="mb-3 text-xs uppercase tracking-[0.18em] text-slate-400 font-['JetBrains_Mono']">Fee Slasher</p>
    <div className="grid grid-cols-2 rounded-2xl bg-black/20 p-1 border border-white/5">
      <button
        type="button"
        onClick={() => setFeeMode('source')}
        className={`rounded-xl px-3 py-2 text-xs transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] ${feeMode === 'source' ? 'bg-[#10B981] text-[#07110E] font-semibold' : 'text-slate-300'}`}
      >
        Pay fee with source Crypto
      </button>
      <button
        type="button"
        onClick={() => setFeeMode('destination')}
        className={`rounded-xl px-3 py-2 text-xs transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] ${feeMode === 'destination' ? 'bg-[#10B981] text-[#07110E] font-semibold' : 'text-slate-300'}`}
      >
        Deduct fee from destination Fiat
      </button>
    </div>

    <div className="mt-4 space-y-2 text-sm font-['JetBrains_Mono'] text-slate-300">
      <div className="flex items-center justify-between"><span className="text-slate-400">Network fee</span><span className="tabular-nums">R {networkFee.toFixed(2)}</span></div>
      <div className="flex items-center justify-between"><span className="text-slate-400">Protocol fee</span><span className="tabular-nums">R {protocolFee.toFixed(2)}</span></div>
      <div className="flex items-center justify-between"><span className="text-slate-400">Bank rail fee</span><span className="tabular-nums">R {bankFee.toFixed(2)}</span></div>
      <div className="mt-1 border-t border-white/10 pt-2 flex items-center justify-between text-white font-bold">
        <span>Total</span>
        <span className="tabular-nums text-cyber-lime">R {(networkFee + protocolFee + bankFee).toFixed(2)}</span>
      </div>
    </div>
  </motion.div>
);

const DestinationArchitect: React.FC<{
  destination: DestinationState;
  setDestination: React.Dispatch<React.SetStateAction<DestinationState>>;
  isValid: boolean;
}> = ({ destination, setDestination, isValid }) => (
  <motion.div layoutId="destination-architect" className="glass-panel glass-panel-hover rounded-3xl p-5 relative overflow-hidden">
    <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-[var(--accent-blue)]/10 blur-[40px] pointer-events-none" />
    <div className="mb-3 flex items-center justify-between">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-400 font-['JetBrains_Mono']">Fiat Destination Architect</p>
      <AnimatePresence>
        {isValid && (
          <motion.span
            initial={{ opacity: 0, scale: 0.8, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 4 }}
            className="inline-flex items-center gap-1 rounded-full border border-cyber-lime/40 bg-cyber-lime/15 px-2 py-1 text-[11px] text-cyber-lime"
          >
            <Check size={12} /> Valid route
          </motion.span>
        )}
      </AnimatePresence>
    </div>

    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-3">
      {BANK_RAILS.map((bank) => (
        <button
          key={bank}
          type="button"
          onClick={() => setDestination((prev) => ({ ...prev, bank }))}
          className={`rounded-xl border px-3 py-2 text-xs text-left transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] ${
            destination.bank === bank ? 'border-cyber-lime bg-cyber-lime/10 text-cyber-lime shadow-[0_0_10px_rgba(204,255,0,0.2)]' : 'border-[var(--surface-border)] bg-[var(--bg-secondary)] text-slate-300 hover:border-slate-500 hover:bg-white/5'
          }`}
        >
          {bank}
        </button>
      ))}
    </div>

    <div className="grid md:grid-cols-2 gap-3">
      <label className="block">
        <span className="sr-only">Account nickname</span>
        <input
          value={destination.nickname}
          onChange={(e) => setDestination((prev) => ({ ...prev, nickname: e.target.value }))}
          placeholder="Account nickname"
          className="w-full rounded-xl border border-slate-700 bg-[#0B0F19] px-3 py-2.5 text-sm text-[#F8F3E8] placeholder:text-slate-500 focus:outline-none focus:border-[#10B981] transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]"
        />
      </label>
      <label className="block">
        <span className="sr-only">Routing number</span>
        <input
          value={destination.routingNumber}
          onChange={(e) => setDestination((prev) => ({ ...prev, routingNumber: e.target.value.replace(/\D/g, '').slice(0, 6) }))}
          placeholder="Routing number"
          className="w-full rounded-xl border border-slate-700 bg-[#0B0F19] px-3 py-2.5 text-sm text-[#F8F3E8] placeholder:text-slate-500 focus:outline-none focus:border-[#10B981] transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] font-['JetBrains_Mono']"
        />
      </label>
      <label className="block md:col-span-2">
        <span className="sr-only">Account number</span>
        <input
          value={destination.accountNumber}
          onChange={(e) => setDestination((prev) => ({ ...prev, accountNumber: e.target.value.replace(/\D/g, '').slice(0, 12) }))}
          placeholder="Account number"
          className="w-full rounded-xl border border-[var(--surface-border)] bg-[var(--bg-secondary)] px-3 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-slate-500 focus:outline-none focus:border-cyber-lime focus:shadow-[0_0_10px_rgba(204,255,0,0.15)] transition-all duration-300 font-mono"
        />
      </label>
    </div>
  </motion.div>
);

const PremiumBridgeConsole: React.FC<PremiumBridgeConsoleProps> = ({
  selectedAsset,
  onAssetChange,
  prices,
  balances,
  onSubmit,
  lastUpdated
}) => {
  const [amountFrom, setAmountFrom] = useState('1.00');
  const [feeMode, setFeeMode] = useState<FeeMode>('destination');
  const [isAssetMenuOpen, setIsAssetMenuOpen] = useState(false);
  const [destination, setDestination] = useState<DestinationState>({
    bank: BANK_RAILS[0],
    nickname: '',
    routingNumber: '',
    accountNumber: ''
  });
  const [activeStage, setActiveStage] = useState<Stage>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lockDeadline, setLockDeadline] = useState(Date.now() + LOCK_DURATION_SECONDS * 1000);
  const [lockRemaining, setLockRemaining] = useState(LOCK_DURATION_SECONDS);

  const stageTimers = useRef<number[]>([]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, (lockDeadline - Date.now()) / 1000);
      setLockRemaining(remaining);
      if (remaining <= 0) {
        setLockDeadline(Date.now() + LOCK_DURATION_SECONDS * 1000);
      }
    }, 100);

    return () => {
      window.clearInterval(timer);
      stageTimers.current.forEach((id) => window.clearTimeout(id));
    };
  }, [lockDeadline]);

  const fromValue = Number.isFinite(parseFloat(amountFrom)) ? parseFloat(amountFrom) : 0;
  const rate = prices[selectedAsset] || 0;
  const grossFiat = fromValue * rate;

  const networkFee = Math.max(8, grossFiat * 0.0028);
  const protocolFee = grossFiat * 0.003;
  const bankFee = Math.max(6, grossFiat * 0.0012);
  const totalFee = networkFee + protocolFee + bankFee;

  const netFiat = feeMode === 'destination' ? Math.max(0, grossFiat - totalFee) : grossFiat;
  const sourceNeeded = feeMode === 'source' ? fromValue + totalFee / Math.max(rate, 1) : fromValue;

  const selectedBalance = balances.find((b) => b.symbol === selectedAsset)?.balance || 0;
  const hasBalance = sourceNeeded <= selectedBalance;
  const destinationValid = /^\d{6}$/.test(destination.routingNumber) && /^\d{8,12}$/.test(destination.accountNumber);

  const lockProgress = (lockRemaining / LOCK_DURATION_SECONDS) * 100;
  const transferHash = useMemo(() => `0x${Math.random().toString(16).slice(2, 18).padEnd(16, 'a')}`, [isProcessing]);

  const beginTransfer = () => {
    if (!hasBalance || !destinationValid || fromValue <= 0 || isProcessing) return;

    stageTimers.current.forEach((id) => window.clearTimeout(id));
    stageTimers.current = [];
    setIsProcessing(true);
    setActiveStage(0);

    [1, 2, 3].forEach((stage, index) => {
      const timer = window.setTimeout(() => {
        setActiveStage(stage as Stage);
      }, (index + 1) * 1500);
      stageTimers.current.push(timer);
    });

    const finishTimer = window.setTimeout(() => {
      const tx: Transaction = {
        id: Math.random().toString(36).slice(2, 11),
        asset: selectedAsset,
        type: 'Swap',
        amountCrypto: fromValue,
        amountZar: netFiat,
        status: 'Settled',
        timestamp: new Date().toLocaleString(),
        txHash: `0x${Math.random().toString(16).slice(2, 34).padEnd(32, 'f')}`,
        recipientAccount: destination.accountNumber,
        recipientBank: destination.bank
      };
      onSubmit(tx);
      setIsProcessing(false);
      setLockDeadline(Date.now() + LOCK_DURATION_SECONDS * 1000);
    }, 6400);

    stageTimers.current.push(finishTimer);
  };

  return (
    <div className="grid lg:grid-cols-5 gap-6">
      <section className="lg:col-span-3 space-y-6 rounded-[2rem] glass-panel p-5 md:p-8 relative pb-24 md:pb-8">
        <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-b from-[var(--surface-glass)] to-transparent pointer-events-none rounded-[2rem]" />
        <motion.div layoutId="swap-container" className="relative overflow-hidden rounded-3xl bg-black/20 border border-white/5 p-5 md:p-6">
          <div className="mb-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] uppercase tracking-[0.16em] font-['JetBrains_Mono']">
            <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-slate-300">1. Amount</div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-slate-300">2. Destination</div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-slate-300">3. Fees</div>
            <div className="rounded-xl border border-cyber-lime/40 bg-cyber-lime/10 px-3 py-2 text-cyber-lime">4. Confirm</div>
          </div>

          <div className="absolute left-0 top-0 h-[2px] bg-cyber-lime transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]" style={{ width: `${lockProgress}%` }} />
          <div className="mb-4 flex items-center justify-between">
            <div className="inline-flex items-center gap-2 text-xs text-slate-300 font-['JetBrains_Mono'] uppercase tracking-[0.18em]">
              <Lock size={12} className="text-cyber-lime" /> Guaranteed rate
            </div>
            <p className="text-xs text-slate-400 font-['JetBrains_Mono'] tabular-nums">Rate locked for {Math.ceil(lockRemaining)}s</p>
          </div>

          <div className="space-y-4">
            <motion.div layoutId="crypto-input" className="rounded-2xl border border-white/10 bg-white/5 p-4 hover:border-white/20 transition-colors">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-400 font-['JetBrains_Mono'] uppercase tracking-[0.16em]">
                <span>From (Crypto)</span>
                <span className="tabular-nums">Avail: {selectedBalance.toFixed(4)} {selectedAsset}</span>
              </div>
              <div className="flex items-end justify-between gap-3">
                <input
                  aria-label="Crypto amount"
                  type="number"
                  value={amountFrom}
                  onChange={(e) => setAmountFrom(e.target.value)}
                  className="w-full bg-transparent text-[#F8F3E8] text-4xl md:text-5xl leading-none font-['Playfair_Display'] focus:outline-none"
                />
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsAssetMenuOpen((prev) => !prev)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-600 bg-[#0B0F19] px-3 py-2 text-sm text-slate-200 transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] hover:border-slate-400"
                  >
                    {selectedAsset} <ChevronDown size={14} />
                  </button>
                  <AnimatePresence>
                    {isAssetMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        className="absolute right-0 z-20 mt-2 w-32 rounded-xl border border-slate-700 bg-[#0F1725] p-1"
                      >
                        {ASSETS.map((asset) => (
                          <button
                            key={asset}
                            type="button"
                            onClick={() => {
                              onAssetChange(asset);
                              setIsAssetMenuOpen(false);
                            }}
                            className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-200 hover:bg-slate-700/60"
                          >
                            {asset}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>

            <motion.div layoutId="fiat-output" className="rounded-2xl border border-white/10 bg-white/5 p-4 hover:border-white/20 transition-colors">
              <div className="mb-2 text-xs text-slate-400 font-['JetBrains_Mono'] uppercase tracking-[0.16em]">To (Fiat)</div>
              <div className="text-white text-4xl md:text-5xl leading-none font-['Playfair_Display'] transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] tabular-nums">
                {netFiat.toLocaleString('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 2 })}
              </div>
              <p className="mt-2 text-xs text-slate-400 font-['JetBrains_Mono'] tabular-nums">
                1 {selectedAsset} = R {rate.toLocaleString('en-ZA', { maximumFractionDigits: 2 })}
              </p>
            </motion.div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 grid grid-cols-2 gap-3 text-xs font-['JetBrains_Mono']">
              <div>
                <p className="text-slate-400 uppercase tracking-wider">Gross</p>
                <p className="text-white tabular-nums">R {grossFiat.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-slate-400 uppercase tracking-wider">Total Fees</p>
                <p className="text-cyber-lime tabular-nums">R {totalFee.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </motion.div>

        <DestinationArchitect destination={destination} setDestination={setDestination} isValid={destinationValid} />

        <FeeSlasher
          feeMode={feeMode}
          setFeeMode={setFeeMode}
          networkFee={networkFee}
          protocolFee={protocolFee}
          bankFee={bankFee}
        />

        <div className="sticky bottom-3 z-20 md:static">
          <div className="rounded-2xl border border-white/10 bg-[#0B0F19]/85 backdrop-blur-md p-3 md:p-0 md:rounded-none md:border-0 md:bg-transparent md:backdrop-blur-none">
            <button
              type="button"
              onClick={beginTransfer}
              disabled={!hasBalance || !destinationValid || fromValue <= 0 || isProcessing}
              className="w-full rounded-2xl bg-cyber-lime px-5 py-4 text-sm font-semibold text-black transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] hover:scale-[1.01] hover:shadow-[0_0_20px_rgba(204,255,0,0.4)] disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Processing transfer...' : 'Bridge to Bank Account'}
            </button>

            {!hasBalance && (
              <p className="text-xs text-amber-300 font-['JetBrains_Mono'] mt-2">
                Insufficient source balance for this transfer including selected fee mode.
              </p>
            )}
          </div>
        </div>
      </section>

      <aside className="lg:col-span-2 rounded-[2rem] glass-panel p-5 md:p-6 flex flex-col gap-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-xl font-['Playfair_Display'] text-white">Live Transaction Network Context</h3>
          <button className="inline-flex items-center gap-1 text-xs text-slate-400 font-['JetBrains_Mono']">
            <RefreshCw size={12} /> {lastUpdated.toLocaleTimeString()}
          </button>
        </div>

        <motion.div layoutId="flight-radar" className="rounded-2xl border border-white/10 bg-white/5 p-4 flex-grow">
          <p className="text-xs uppercase tracking-[0.16em] text-slate-400 font-['JetBrains_Mono'] mb-2">Flight Radar Stepper</p>
          <div className="space-y-1">
            {[0, 1, 2, 3].map((stage) => (
              <StageLabel key={stage} stage={stage as Stage} activeStage={activeStage} processing={isProcessing} />
            ))}
          </div>
        </motion.div>

        <motion.div layoutId="tx-hash" className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-['JetBrains_Mono'] text-slate-400">
            <span>Current hash</span>
            <span className="inline-flex items-center gap-1 text-[#10B981]">
              <span className={`h-1.5 w-1.5 rounded-full ${isProcessing ? 'bg-[#10B981] animate-pulse' : 'bg-slate-500'}`} /> live
            </span>
          </div>
          <p className="text-xs text-slate-200 font-['JetBrains_Mono'] break-all">{transferHash}</p>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
            <div>
              <p className="text-[11px] text-slate-400 font-['JetBrains_Mono']">Destination rail</p>
              <p className="text-sm text-white">{destination.bank}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-['JetBrains_Mono']">Compliance</p>
              <p className="text-sm text-cyber-lime inline-flex items-center gap-1"><ShieldCheck size={14} /> Active</p>
            </div>
          </div>
        </motion.div>
      </aside>
    </div>
  );
};

export default PremiumBridgeConsole;
