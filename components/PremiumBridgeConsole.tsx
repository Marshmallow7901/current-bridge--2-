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
  <div className="rounded-3xl border border-slate-700/70 bg-[#0F1725] p-5">
    <p className="mb-3 text-xs uppercase tracking-[0.18em] text-slate-400 font-['JetBrains_Mono']">Fee Slasher</p>
    <div className="grid grid-cols-2 rounded-2xl border border-slate-700/80 bg-[#0B0F19] p-1">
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
      <div className="flex items-center justify-between"><span>Network fee</span><span>R {networkFee.toFixed(2)}</span></div>
      <div className="flex items-center justify-between"><span>Protocol fee</span><span>R {protocolFee.toFixed(2)}</span></div>
      <div className="flex items-center justify-between"><span>Bank rail fee</span><span>R {bankFee.toFixed(2)}</span></div>
      <div className="mt-1 border-t border-slate-700 pt-2 flex items-center justify-between text-[#F8F3E8]">
        <span>Total</span>
        <span>R {(networkFee + protocolFee + bankFee).toFixed(2)}</span>
      </div>
    </div>
  </div>
);

const DestinationArchitect: React.FC<{
  destination: DestinationState;
  setDestination: React.Dispatch<React.SetStateAction<DestinationState>>;
  isValid: boolean;
}> = ({ destination, setDestination, isValid }) => (
  <div className="rounded-3xl border border-slate-700/70 bg-[#0F1725] p-5">
    <div className="mb-3 flex items-center justify-between">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-400 font-['JetBrains_Mono']">Fiat Destination Architect</p>
      <AnimatePresence>
        {isValid && (
          <motion.span
            initial={{ opacity: 0, scale: 0.8, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 4 }}
            className="inline-flex items-center gap-1 rounded-full border border-[#10B981]/40 bg-[#10B981]/15 px-2 py-1 text-[11px] text-[#A7F3D0]"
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
            destination.bank === bank ? 'border-[#10B981]/60 bg-[#10B981]/12 text-[#D1FAE5]' : 'border-slate-700 bg-[#0B0F19] text-slate-300 hover:border-slate-500'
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
          className="w-full rounded-xl border border-slate-700 bg-[#0B0F19] px-3 py-2.5 text-sm text-[#F8F3E8] placeholder:text-slate-500 focus:outline-none focus:border-[#10B981] transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] font-['JetBrains_Mono']"
        />
      </label>
    </div>
  </div>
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
      <section className="lg:col-span-3 space-y-5 rounded-[2rem] border border-slate-700 bg-[#111827] p-5 md:p-6">
        <div className="relative overflow-hidden rounded-3xl border border-slate-700/70 bg-[#0B0F19] p-5 md:p-6">
          <div className="absolute left-0 top-0 h-[2px] bg-[#10B981] transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]" style={{ width: `${lockProgress}%` }} />
          <div className="mb-4 flex items-center justify-between">
            <div className="inline-flex items-center gap-2 text-xs text-slate-300 font-['JetBrains_Mono'] uppercase tracking-[0.18em]">
              <Lock size={12} className="text-[#10B981]" /> Guaranteed rate
            </div>
            <p className="text-xs text-slate-400 font-['JetBrains_Mono']">Rate locked for {Math.ceil(lockRemaining)}s</p>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-700 bg-[#111827] p-4">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-400 font-['JetBrains_Mono'] uppercase tracking-[0.16em]">
                <span>From (Crypto)</span>
                <span>Avail: {selectedBalance.toFixed(4)} {selectedAsset}</span>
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
            </div>

            <div className="rounded-2xl border border-slate-700 bg-[#111827] p-4">
              <div className="mb-2 text-xs text-slate-400 font-['JetBrains_Mono'] uppercase tracking-[0.16em]">To (Fiat)</div>
              <div className="text-[#F8F3E8] text-4xl md:text-5xl leading-none font-['Playfair_Display'] transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]">
                {netFiat.toLocaleString('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 2 })}
              </div>
              <p className="mt-2 text-xs text-slate-400 font-['JetBrains_Mono']">
                1 {selectedAsset} = R {rate.toLocaleString('en-ZA', { maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        </div>

        <DestinationArchitect destination={destination} setDestination={setDestination} isValid={destinationValid} />

        <FeeSlasher
          feeMode={feeMode}
          setFeeMode={setFeeMode}
          networkFee={networkFee}
          protocolFee={protocolFee}
          bankFee={bankFee}
        />

        <button
          type="button"
          onClick={beginTransfer}
          disabled={!hasBalance || !destinationValid || fromValue <= 0 || isProcessing}
          className="w-full rounded-2xl bg-[#10B981] px-5 py-3.5 text-sm font-semibold text-[#03140E] transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] hover:translate-y-[-1px] hover:shadow-[0_14px_28px_rgba(16,185,129,0.25)] disabled:opacity-45 disabled:cursor-not-allowed"
        >
          {isProcessing ? 'Processing transfer...' : 'Bridge to Bank Account'}
        </button>

        {!hasBalance && (
          <p className="text-xs text-amber-300 font-['JetBrains_Mono']">
            Insufficient source balance for this transfer including selected fee mode.
          </p>
        )}
      </section>

      <aside className="lg:col-span-2 rounded-[2rem] border border-slate-700 bg-[#0B0F19] p-5 md:p-6">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-xl font-['Playfair_Display'] text-[#F8F3E8]">Live Transaction Network Context</h3>
          <button className="inline-flex items-center gap-1 text-xs text-slate-400 font-['JetBrains_Mono']">
            <RefreshCw size={12} /> {lastUpdated.toLocaleTimeString()}
          </button>
        </div>

        <div className="rounded-2xl border border-slate-700 bg-[#111827] p-4 mb-4">
          <p className="text-xs uppercase tracking-[0.16em] text-slate-400 font-['JetBrains_Mono'] mb-2">Flight Radar Stepper</p>
          <div className="space-y-1">
            {[0, 1, 2, 3].map((stage) => (
              <StageLabel key={stage} stage={stage as Stage} activeStage={activeStage} processing={isProcessing} />
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-700 bg-[#111827] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-['JetBrains_Mono'] text-slate-400">
            <span>Current hash</span>
            <span className="inline-flex items-center gap-1 text-[#10B981]">
              <span className={`h-1.5 w-1.5 rounded-full ${isProcessing ? 'bg-[#10B981] animate-pulse' : 'bg-slate-500'}`} /> live
            </span>
          </div>
          <p className="text-xs text-slate-200 font-['JetBrains_Mono'] break-all">{transferHash}</p>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-700/90">
            <div>
              <p className="text-[11px] text-slate-400 font-['JetBrains_Mono']">Destination rail</p>
              <p className="text-sm text-[#F8F3E8]">{destination.bank}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-['JetBrains_Mono']">Compliance</p>
              <p className="text-sm text-[#A7F3D0] inline-flex items-center gap-1"><ShieldCheck size={14} /> Active</p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default PremiumBridgeConsole;
