import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleGenAI } from '@google/genai';
import { CheckCircle2, AlertCircle, X, Sparkles, Activity } from 'lucide-react';

import Navbar from './components/Navbar';
import SwapWidget from './components/SwapWidget';
import BankGrid from './components/BankGrid';
import PriceChart from './components/PriceChart';
import AssetsView from './components/AssetsView';
import CardsView from './components/CardsView';
import ActivityStream from './components/ActivityStream';
import PaymentsView from './components/PaymentsView';
import LandingPage from './components/LandingPage';
import DashboardOverview from './components/DashboardOverview';
import Whitepaper from './components/Whitepaper';
import AuthView from './components/AuthView';
import PrivacyView from './components/PrivacyView';
import SecurityView from './components/SecurityView';
import ProtocolView from './components/ProtocolView';
import AIAdvisor from './components/AIAdvisor';
import ProfileVault from './components/ProfileVault';
import PremiumBridgeConsole from './components/PremiumBridgeConsole';
import KYCView from './components/KYCView';
import {
  Bank,
  AssetType,
  Transaction,
  SavedPayee,
  RecurringPayment,
  Notification,
  User,
  AssetBalance,
  PricePoint
} from './types';
import { BANKS, INITIAL_TRANSACTIONS, ASSET_BALANCES, MOCK_CHART_DATA } from './constants';

const App: React.FC = () => {
  const [viewState, setViewState] = useState<'landing' | 'auth' | 'dashboard' | 'privacy' | 'security' | 'protocol'>('landing');
  const [showWhitepaper, setShowWhitepaper] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);

  const [dbStatus, setDbStatus] = useState<'connected' | 'syncing' | 'error'>('connected');

  const [user, setUser] = useState<User | null>(() => {
    const activeId = localStorage.getItem('current_active_session');
    if (activeId) {
      const registry = JSON.parse(localStorage.getItem('current_registry') || '{}');
      return registry[activeId]?.profile || null;
    }
    return null;
  });
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const [selectedBank, setSelectedBank] = useState<Bank | null>(BANKS[1]);
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [selectedAsset, setSelectedAsset] = useState<AssetType>('ETH');

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [balances, setBalances] = useState<AssetBalance[]>(ASSET_BALANCES);
  const [savedPayees, setSavedPayees] = useState<SavedPayee[]>([]);
  const [recurringPayments, setRecurringPayments] = useState<RecurringPayment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const [prices, setPrices] = useState<Record<AssetType, number>>({
    ETH: 52450.0,
    BTC: 1750000.0,
    SOL: 2850.0,
    USDC: 18.85,
    CURR: 24.5,
    ZAR: 1.0
  });
  const [assetVolatility, setAssetVolatility] = useState<Record<AssetType, number>>({
    BTC: 0,
    ETH: 0,
    SOL: 0,
    USDC: 0,
    CURR: 0,
    ZAR: 0
  });

  const [isLoadingPrices, setIsLoadingPrices] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  useEffect(() => {
    if (!user?.id) return;

    const registry = JSON.parse(localStorage.getItem('current_registry') || '{}');
    const userData = registry[user.id] || {};

    setTransactions(userData.transactions || INITIAL_TRANSACTIONS);
    setBalances(userData.balances || ASSET_BALANCES);
    setSavedPayees(userData.payees || []);
    setRecurringPayments(userData.recurring || []);
    setViewState('dashboard');
  }, [user?.id]);

  const syncToRegistry = useCallback(() => {
    if (!user?.id) return;

    setDbStatus('syncing');
    const registry = JSON.parse(localStorage.getItem('current_registry') || '{}');
    registry[user.id] = {
      profile: user,
      transactions,
      balances,
      payees: savedPayees,
      recurring: recurringPayments,
      lastSynced: new Date().toISOString()
    };
    localStorage.setItem('current_registry', JSON.stringify(registry));
    setTimeout(() => setDbStatus('connected'), 500);
  }, [user, transactions, balances, savedPayees, recurringPayments]);

  useEffect(() => {
    const timeout = setTimeout(syncToRegistry, 300);
    return () => clearTimeout(timeout);
  }, [syncToRegistry]);

  const notify = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).slice(2, 9);
    setNotifications((prev) => [{ id, message, type }, ...prev]);
    setTimeout(() => setNotifications((prev) => prev.filter((n) => n.id !== id)), 4500);
  }, []);

  const callGeminiWithRetry = async (prompt: string, jsonMode: boolean = false, maxRetries = 2) => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_API_KEY;
    if (!apiKey) return undefined;

    const ai = new GoogleGenAI({ apiKey });
    let retryCount = 0;

    while (retryCount < maxRetries) {
      try {
        const responsePromise = ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: jsonMode ? { responseMimeType: 'application/json' } : undefined
        });

        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('TIMEOUT')), 6000)
        );

        const response: any = await Promise.race([responsePromise, timeoutPromise]);
        return response.text;
      } catch (error: any) {
        if (error?.message?.includes('429') || error?.message === 'TIMEOUT') {
          retryCount += 1;
          await new Promise((resolve) => setTimeout(resolve, 550));
        } else {
          throw error;
        }
      }
    }

    return undefined;
  };

  const handleLogin = (email: string) => {
    setIsAuthenticating(true);
    setDbStatus('syncing');

    setTimeout(() => {
      const registry = JSON.parse(localStorage.getItem('current_registry') || '{}');
      let targetUser: User;
      const existingId = Object.keys(registry).find((id) => registry[id].profile.email === email);

      if (existingId) {
        targetUser = registry[existingId].profile;
      } else {
        const newId = `USR-${Math.random().toString(36).slice(2, 11).toUpperCase()}`;
        targetUser = {
          id: newId,
          email,
          name: email.split('@')[0],
          kycStatus: 'unverified',
          internalWallet: `0x${Math.random().toString(16).slice(2, 42)}`
        };
      }

      localStorage.setItem('current_active_session', targetUser.id);
      setUser(targetUser);
      setIsAuthenticating(false);
      setActiveTab('Dashboard');
      setViewState('dashboard');
      notify('Demo profile opened locally. No identity verification was performed.', 'success');
    }, 1800);
  };

  const handleLogout = () => {
    localStorage.removeItem('current_active_session');
    setUser(null);
    setViewState('landing');
    setTransactions([]);
    setBalances(ASSET_BALANCES);
    notify('Session cleared.', 'info');
  };

  const updateBalance = useCallback((symbol: AssetType, amount: number) => {
    setBalances((prev) =>
      prev.map((b) => (b.symbol === symbol ? { ...b, balance: Math.max(0, b.balance + amount) } : b))
    );
  }, []);

  const addTransaction = useCallback(
    (tx: Transaction) => {
      setTransactions((prev) => [tx, ...prev]);

      if (tx.type === 'Swap') {
        updateBalance(tx.asset, -(tx.amountCrypto || 0));
        updateBalance('ZAR', tx.amountZar);
      } else if (tx.type === 'Deposit') {
        updateBalance(tx.asset, tx.amountCrypto || 0);
      } else if (['External Transfer', 'Bill Payment', 'Internal Transfer', 'Card Payment'].includes(tx.type)) {
        updateBalance('ZAR', -tx.amountZar);
      }

      if (tx.type !== 'Deposit') {
        updateBalance('CURR', 0.001);
      }

      notify(`${tx.type} added to the local demo ledger.`, 'success');
    },
    [notify, updateBalance]
  );

  const fetchPrices = useCallback(async () => {
    if (!user || isLoadingPrices) return;

    setIsLoadingPrices(true);
    try {
      const cgResponse = await fetch(
        'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,usd-coin&vs_currencies=zar'
      );

      if (cgResponse.ok) {
        const data = await cgResponse.json();
        const newPrices = {
          BTC: data.bitcoin.zar,
          ETH: data.ethereum.zar,
          SOL: data.solana.zar,
          USDC: data['usd-coin'].zar,
          CURR: data.ethereum.zar / 2000,
          ZAR: 1.0
        };

        setPrices((prev) => ({ ...prev, ...newPrices }));
        setLastUpdated(new Date());
      }
    } catch (error) {
      console.warn('Price oracle fallback triggered.');
    } finally {
      setIsLoadingPrices(false);
    }
  }, [isLoadingPrices, user]);

  const fetchHistoricalData = useCallback(
    async (asset: AssetType): Promise<{ data: PricePoint[]; source: 'api' | 'fallback' }> => {
      const currentPrice = prices[asset] || 0;
      const assetIds: Record<AssetType, string | null> = {
        BTC: 'bitcoin',
        ETH: 'ethereum',
        SOL: 'solana',
        USDC: 'usd-coin',
        CURR: null,
        ZAR: null
      };

      const updateVolatility = (history: PricePoint[]) => {
        const values = history.map((point) => point.price).filter((value) => Number.isFinite(value));
        if (values.length === 0) return;

        const min = Math.min(...values);
        const max = Math.max(...values);
        const last = values[values.length - 1] || 1;
        const range = last ? ((max - min) / last) * 100 : 0;
        setAssetVolatility((prev) => ({ ...prev, [asset]: Number(range.toFixed(2)) }));
      };

      const buildSyntheticHistory = () => {
        const baseline = MOCK_CHART_DATA[MOCK_CHART_DATA.length - 1].price || 1;
        const scaled = MOCK_CHART_DATA.map((p) => ({
          ...p,
          price: p.price * (currentPrice / baseline)
        }));
        updateVolatility(scaled);
        return scaled;
      };

      const assetId = assetIds[asset];
      if (!assetId) {
        return { data: buildSyntheticHistory(), source: 'fallback' };
      }

      try {
        const response = await fetch(
          `https://api.coingecko.com/api/v3/coins/${assetId}/market_chart?vs_currency=zar&days=1&interval=hourly`
        );
        if (!response.ok) throw new Error('COINGECKO_HISTORY_FAILED');

        const data = await response.json();
        const rawPoints: [number, number][] = data?.prices || [];
        if (rawPoints.length === 0) throw new Error('COINGECKO_HISTORY_EMPTY');

        const desiredPoints = 7;
        const step = Math.max(1, Math.floor(rawPoints.length / desiredPoints));
        const sampled: [number, number][] = [];
        for (let i = 0; i < rawPoints.length; i += step) sampled.push(rawPoints[i]);

        const lastPoint = rawPoints[rawPoints.length - 1];
        if (sampled[sampled.length - 1] !== lastPoint) sampled.push(lastPoint);

        const history = sampled.slice(0, desiredPoints).map(([timestamp, price]) => ({
          time: new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          price
        }));

        updateVolatility(history);
        return { data: history, source: 'api' };
      } catch {
        console.warn('History fetch failed, using synthetic history.');
        return { data: buildSyntheticHistory(), source: 'fallback' };
      }
    },
    [prices]
  );

  useEffect(() => {
    if (!user || viewState !== 'dashboard') return;

    fetchPrices();
    const interval = setInterval(fetchPrices, 120000);
    return () => clearInterval(interval);
  }, [fetchPrices, user, viewState]);

  const handleNavigate = (target: string) => {
    if (target === 'dashboard') {
      setViewState('dashboard');
      return;
    }

    if (['Dashboard', 'Swap', 'Assets', 'Cards', 'Payments', 'Activity', 'Settings'].includes(target)) {
      setActiveTab(target);
      setViewState('dashboard');
      return;
    }

    if (target === 'landing') {
      setViewState('landing');
      return;
    }

    if (target === 'privacy' || target === 'security' || target === 'protocol') {
      setViewState(target);
      return;
    }

    // Any unknown target from nav defaults to dashboard.
    setViewState('dashboard');
  };

  const renderContent = () => {
    if (viewState === 'landing') {
      return (
        <LandingPage
          onEnter={() => setViewState(user ? 'dashboard' : 'auth')}
          onShowWhitepaper={() => setShowWhitepaper(true)}
          onNavigate={handleNavigate}
        />
      );
    }

    if (viewState === 'auth') {
      return <AuthView onLogin={handleLogin} onBack={() => setViewState('landing')} isLoading={isAuthenticating} />;
    }

    if (viewState === 'privacy') {
      return <PrivacyView onBack={() => setViewState(user ? 'dashboard' : 'landing')} />;
    }

    if (viewState === 'security') {
      return <SecurityView onBack={() => setViewState(user ? 'dashboard' : 'landing')} />;
    }

    if (viewState === 'protocol') {
      return <ProtocolView onBack={() => setViewState(user ? 'dashboard' : 'landing')} />;
    }

    switch (activeTab) {
      case 'Dashboard':
        return (
          <DashboardOverview
            user={user}
            balances={balances}
            prices={prices}
            transactions={transactions}
            onNavigate={handleNavigate}
          />
        );
      case 'Swap':
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#101620]/40 p-4 rounded-2xl border border-white/5">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Activity size={18} className="text-[#39FF14]" />
                  <div className="absolute inset-0 bg-[#39FF14]/20 blur-md rounded-full animate-pulse" />
                </div>
                <div>
                  <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest font-bold">DEMO WORKSPACE STATUS</p>
                  <p className="text-xs font-bold text-white flex items-center gap-2">
                    {dbStatus === 'connected' ? 'Local demo data ready' : 'Saving local demo data...'}
                    <span className={`w-1.5 h-1.5 rounded-full ${dbStatus === 'connected' ? 'bg-[#39FF14]' : 'bg-amber-400 animate-pulse'}`} />
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAiOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-[#00F0FF]/10 border border-[#00F0FF]/20 rounded-xl text-[#00F0FF] hover:bg-[#00F0FF]/20 transition-all group"
              >
                <Sparkles size={14} className="group-hover:rotate-12 transition-transform" />
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest">Open Ci Advisor</span>
              </button>
            </div>

            <PremiumBridgeConsole
              selectedAsset={selectedAsset}
              onAssetChange={setSelectedAsset}
              prices={prices}
              balances={balances}
              onSubmit={addTransaction}
              lastUpdated={lastUpdated}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-7 space-y-6">
                <PriceChart
                  prices={prices}
                  selectedAsset={selectedAsset}
                  isLoading={isLoadingPrices}
                  lastUpdated={lastUpdated}
                  onFetchHistory={fetchHistoricalData}
                />
                <ActivityStream transactions={transactions.slice(0, 5)} />
              </motion.div>

              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-5 w-full space-y-6">
                <SwapWidget
                  selectedBank={selectedBank}
                  prices={prices}
                  isLoadingPrices={isLoadingPrices}
                  selectedAsset={selectedAsset}
                  onAssetChange={setSelectedAsset}
                  onSuccess={addTransaction}
                  onRefresh={fetchPrices}
                  lastUpdated={lastUpdated}
                  assetBalances={balances}
                  volatility={assetVolatility[selectedAsset]}
                />
                <div className="bg-[#101620]/50 border border-white/5 rounded-3xl p-6">
                  <h3 className="font-semibold mb-4 text-sm uppercase tracking-widest text-gray-500">Bank Settlement Rails</h3>
                  <BankGrid selectedBank={selectedBank} onSelectBank={setSelectedBank} />
                </div>
              </motion.div>
            </div>
          </div>
        );
      case 'Assets':
        return <AssetsView prices={prices} balances={balances} user={user} onTransaction={addTransaction} />;
      case 'Cards':
        return <CardsView />;
      case 'Payments':
        return (
          <PaymentsView
            onPayment={addTransaction}
            initialSavedPayees={savedPayees}
            onUpdatePayees={setSavedPayees}
            initialRecurring={recurringPayments}
            onUpdateRecurring={setRecurringPayments}
            balances={balances}
          />
        );
      case 'Activity':
        return <ActivityStream transactions={transactions} />;
      case 'Settings':
        if (user && user.kycStatus === 'unverified') {
          return <KYCView user={user} onComplete={(status) => setUser({ ...user, kycStatus: status })} />;
        }
        return (
          <ProfileVault
            user={user}
            onUserUpdate={setUser}
            onResetData={() => {
              setTransactions([]);
              notify('Local ledger cache purged.', 'info');
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0E17] text-white selection:bg-[#00F0FF]/30">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isConnected={!!user}
        onDisconnect={handleLogout}
        onToggleLanding={() => setViewState(viewState === 'dashboard' ? 'landing' : user ? 'dashboard' : 'auth')}
        onNavigate={handleNavigate}
        isLandingMode={viewState === 'landing'}
        dbStatus={dbStatus}
        userName={user?.name || user?.email}
      />

      <div className="fixed top-24 right-4 z-[100] flex flex-col gap-3 w-80 pointer-events-none">
        <AnimatePresence>
          {notifications.map((n) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, x: 20 }}
              className="pointer-events-auto bg-[#101620]/90 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-2xl flex items-start gap-3"
            >
              <div className={`${n.type === 'success' ? 'text-[#39FF14]' : n.type === 'error' ? 'text-red-400' : 'text-[#00F0FF]'}`}>
                {n.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              </div>
              <p className="text-sm font-medium flex-1">{n.message}</p>
              <button onClick={() => setNotifications((prev) => prev.filter((item) => item.id !== n.id))} className="text-gray-500 hover:text-white">
                <X size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <main className={`${viewState === 'dashboard' ? 'min-h-screen px-4 pb-28 pt-24 sm:px-6 lg:ml-[220px] lg:px-7 lg:pb-10 lg:pt-[92px]' : ''}`}>
        <AnimatePresence mode="wait">
          <motion.div key={viewState + activeTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      <AIAdvisor
        isOpen={isAiOpen}
        onClose={() => setIsAiOpen(false)}
        user={user}
        balances={balances}
        prices={prices}
        onRetryHelper={callGeminiWithRetry}
      />
      {showWhitepaper && <Whitepaper onClose={() => setShowWhitepaper(false)} />}

      <footer className={`${viewState === 'dashboard' ? 'hidden' : 'mt-auto border-t border-white/5 bg-[#0D121F]/50 py-10'}`}>
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setViewState('landing')}>
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#00F0FF] to-[#39FF14]" />
            <span className="font-bold tracking-tighter text-xl uppercase">Current</span>
          </div>
          <p className="text-gray-500 text-[10px] font-mono uppercase tracking-[0.2em] text-center">Product preview • Local demo data • {dbStatus.toUpperCase()}</p>
          <div className="flex gap-6 text-[10px] font-mono uppercase tracking-widest text-gray-500">
            <button onClick={() => setViewState('privacy')} className="hover:text-white">Privacy</button>
            <button onClick={() => setViewState('security')} className="hover:text-white">Security</button>
            <button onClick={() => setShowWhitepaper(true)} className="hover:text-white">Whitepaper</button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
