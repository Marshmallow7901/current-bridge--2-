
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User as UserIcon, Shield, Bell, Key, Smartphone, 
  ChevronRight, CheckCircle2, AlertTriangle, Fingerprint, Eye, EyeOff, ShieldCheck, Landmark, Database, Download, Trash2, RefreshCw, Loader2
} from 'lucide-react';
import { User, WhitelistedWallet, WhitelistedBankAccount } from '../types';
import ExplorerAcademyTracker from './ExplorerAcademyTracker';

interface ProfileVaultProps {
  user: User | null;
  onUserUpdate: (user: User) => void;
  onResetData: () => void;
}

const ProfileVault: React.FC<ProfileVaultProps> = ({ user, onUserUpdate, onResetData }) => {
  const [showKey, setShowKey] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [documentStates, setDocumentStates] = useState<Record<'id' | 'proof' | 'face', 'pending' | 'verified' | 'action_required'>>({
    id: 'pending',
    proof: 'pending',
    face: 'pending'
  });
  const [antiPhishingCodeInput, setAntiPhishingCodeInput] = useState(user?.antiPhishingCode || '');
  const [walletLabel, setWalletLabel] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [bankLabel, setBankLabel] = useState('');
  const [bankName, setBankName] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [whitelistedWallets, setWhitelistedWallets] = useState<WhitelistedWallet[]>([]);
  const [whitelistedBanks, setWhitelistedBanks] = useState<WhitelistedBankAccount[]>([]);

  useEffect(() => {
    if (!user?.id) return;
    const storedWallets = JSON.parse(localStorage.getItem(`current_whitelist_wallets_${user.id}`) || '[]');
    const storedBanks = JSON.parse(localStorage.getItem(`current_whitelist_banks_${user.id}`) || '[]');
    setWhitelistedWallets(storedWallets);
    setWhitelistedBanks(storedBanks);
    setAntiPhishingCodeInput(user.antiPhishingCode || '');
  }, [user?.id, user?.antiPhishingCode]);

  const persistWhitelists = (wallets: WhitelistedWallet[], banks: WhitelistedBankAccount[]) => {
    if (!user?.id) return;
    localStorage.setItem(`current_whitelist_wallets_${user.id}`, JSON.stringify(wallets));
    localStorage.setItem(`current_whitelist_banks_${user.id}`, JSON.stringify(banks));
  };

  const formatCooldown = (activeAfter: string) => {
    const remainingMs = new Date(activeAfter).getTime() - Date.now();
    if (remainingMs <= 0) return 'Active';
    const hours = Math.ceil(remainingMs / (1000 * 60 * 60));
    return `Cooldown ${hours}h`;
  };

  const saveAntiPhishingCode = () => {
    if (!user) return;
    onUserUpdate({ ...user, antiPhishingCode: antiPhishingCodeInput.trim() });
  };

  const addWhitelistedWallet = () => {
    if (!walletLabel.trim() || !walletAddress.trim()) return;
    const now = new Date();
    const activeAfter = new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString();
    const nextWallets = [{
      id: Math.random().toString(36).substr(2, 9),
      label: walletLabel.trim(),
      address: walletAddress.trim(),
      addedAt: now.toISOString(),
      activeAfter
    }, ...whitelistedWallets];
    setWhitelistedWallets(nextWallets);
    persistWhitelists(nextWallets, whitelistedBanks);
    setWalletLabel('');
    setWalletAddress('');
  };

  const addWhitelistedBank = () => {
    if (!bankLabel.trim() || !bankName.trim() || !bankAccount.trim()) return;
    const now = new Date();
    const activeAfter = new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString();
    const nextBanks = [{
      id: Math.random().toString(36).substr(2, 9),
      label: bankLabel.trim(),
      bankName: bankName.trim(),
      accountNumber: bankAccount.trim(),
      addedAt: now.toISOString(),
      activeAfter
    }, ...whitelistedBanks];
    setWhitelistedBanks(nextBanks);
    persistWhitelists(whitelistedWallets, nextBanks);
    setBankLabel('');
    setBankName('');
    setBankAccount('');
  };

  const handleVerify = () => {
    setIsVerifying(true);
    if (user) onUserUpdate({ ...user, kycStatus: 'pending' });
    setTimeout(() => {
      if (user) onUserUpdate({ ...user, kycStatus: 'verified' });
      setDocumentStates({ id: 'verified', proof: 'verified', face: 'verified' });
      setIsVerifying(false);
    }, 2500);
  };

  const handleResync = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 2000);
  };

  const exportData = () => {
    const registry = JSON.parse(localStorage.getItem('current_registry') || '{}');
    const userData = registry[user?.id || ''] || {};
    const blob = new Blob([JSON.stringify(userData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `current_ledger_${user?.id}.json`;
    a.click();
  };

  const sections = [
    {
      title: 'Profile Context',
      icon: UserIcon,
      items: [
        { label: 'Display Identity', value: user?.name, type: 'text' },
        { label: 'Authorized Email', value: user?.email, type: 'text' },
        { label: 'Verification Tier', value: user?.kycStatus === 'verified' ? 'Tier 1: Sovereign' : 'Tier 0: Restricted', type: 'status' },
      ]
    },
    {
      title: 'Terminal Security',
      icon: Shield,
      items: [
        { label: 'Biometric Unlock', active: true, type: 'toggle' },
        { label: 'Two-Factor Authentication', active: true, type: 'toggle' },
        { label: 'MPC Vault Protection', active: true, type: 'toggle' },
      ]
    }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      <div className="space-y-2">
        <h2 className="text-4xl tracking-tight font-['Playfair_Display'] text-[#F8F3E8]">Terminal Configuration</h2>
        <p className="text-slate-400 font-medium">Manage identity, compliance, and destination controls with minimal friction.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <ExplorerAcademyTracker progress={65} />

          <div className="bg-[#111827] border border-slate-700/70 rounded-[40px] p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg">Tiered Verification Dashboard</h3>
                <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold">KYC and AML Routing</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider ${
                user?.kycStatus === 'verified' ? 'bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/30' :
                user?.kycStatus === 'pending' ? 'bg-amber-400/10 text-amber-400 border border-amber-400/30' :
                'bg-white/5 text-slate-400 border border-white/10'
              }`}>
                {user?.kycStatus === 'verified' ? 'Verified' : user?.kycStatus === 'pending' ? 'Pending' : 'Action Required'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { tier: 'Tier 1', limit: 'Max R10,000/day', active: user?.kycStatus !== 'unverified' },
                { tier: 'Tier 2', limit: 'Max R100,000/day', active: user?.kycStatus === 'verified' },
                { tier: 'Tier 3', limit: 'Institutional limits', active: user?.kycStatus === 'business_verified' }
              ].map((item) => (
                <div key={item.tier} className={`rounded-2xl border p-4 ${item.active ? 'border-[#10B981]/30 bg-[#10B981]/8' : 'border-white/10 bg-white/[0.02]'}`}>
                  <p className="text-sm font-bold">{item.tier}</p>
                  <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{item.limit}</p>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              {[
                { id: 'id', label: 'Government ID' },
                { id: 'proof', label: 'Proof of Residence' },
                { id: 'face', label: 'Face Match Verification' }
              ].map((doc) => {
                const state = documentStates[doc.id as 'id' | 'proof' | 'face'];
                return (
                  <div key={doc.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                    <span className="text-sm text-slate-300">{doc.label}</span>
                    <span className={`text-[10px] font-mono uppercase tracking-wider ${
                      state === 'verified' ? 'text-[#10B981]' : state === 'pending' ? 'text-amber-400' : 'text-red-400'
                    }`}>
                      {state === 'verified' ? 'Verified' : state === 'pending' ? 'Pending' : 'Action Required'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Data Sovereign Controls */}
          <div className="bg-[#111827] border border-slate-700/70 rounded-[40px] p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-500 border border-amber-500/20">
                  <Database size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Ledger Management</h3>
                  <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold">Local Database Ingress</p>
                </div>
              </div>
              <button 
                onClick={handleResync}
                className="p-2 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-all"
              >
                <RefreshCw size={14} className={isSyncing ? 'animate-spin text-amber-500' : 'text-gray-400'} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button 
                onClick={exportData}
                className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl hover:border-[#10B981]/30 group transition-all"
              >
                <div className="flex items-center gap-3">
                  <Download size={18} className="text-[#10B981]" />
                  <span className="text-xs font-bold">Backup Ledger</span>
                </div>
                <ChevronRight size={14} className="text-gray-600 group-hover:text-white" />
              </button>
              <button 
                onClick={onResetData}
                className="flex items-center justify-between p-4 bg-red-500/5 border border-red-500/10 rounded-2xl hover:border-red-500/30 group transition-all"
              >
                <div className="flex items-center gap-3">
                  <Trash2 size={18} className="text-red-400" />
                  <span className="text-xs font-bold text-red-400">Purge Cache</span>
                </div>
                <ChevronRight size={14} className="text-gray-600 group-hover:text-white" />
              </button>
            </div>
          </div>

          {sections.map((section, idx) => (
            <motion.div 
              key={idx} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}
              className="bg-[#111827] border border-slate-700/70 rounded-[32px] overflow-hidden"
            >
              <div className="p-6 border-b border-white/5 flex items-center gap-3">
                <section.icon size={20} className="text-[#10B981]" />
                <h3 className="font-bold text-lg uppercase tracking-wider text-sm">{section.title}</h3>
              </div>
              <div className="divide-y divide-white/5">
                {section.items.map((item, i) => (
                  <div key={i} className="p-6 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                    <span className="text-sm text-slate-400">{item.label}</span>
                    <div className="flex items-center gap-3">
                      {item.type === 'text' && <span className="text-sm font-bold text-white">{item.value}</span>}
                      {item.type === 'status' && (
                        <div className="flex items-center gap-3">
                          <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${user?.kycStatus === 'verified' ? 'bg-[#10B981]/10 border-[#10B981]/20 text-[#10B981]' : 'bg-amber-400/10 border-amber-400/20 text-amber-400'} text-[10px] font-mono font-bold uppercase tracking-widest`}>
                            {user?.kycStatus === 'verified' ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />} {item.value}
                          </div>
                          {user?.kycStatus !== 'verified' && (
                            <button 
                              onClick={handleVerify}
                              disabled={isVerifying}
                              className="px-4 py-1.5 bg-[#10B981] text-[#04170f] rounded-lg text-[10px] font-bold uppercase tracking-widest hover:scale-105 transition-transform disabled:opacity-50 flex items-center gap-2"
                            >
                              {isVerifying ? <Loader2 size={12} className="animate-spin" /> : 'Verify Now'}
                            </button>
                          )}
                        </div>
                      )}
                      {item.type === 'toggle' && (
                        <div className={`w-10 h-5 rounded-full p-1 cursor-pointer transition-all ${item.active ? 'bg-[#10B981]' : 'bg-gray-700'}`}>
                          <div className={`w-3 h-3 bg-white rounded-full transition-transform ${item.active ? 'translate-x-5' : 'translate-x-0'}`} />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#111827] border border-slate-700/70 rounded-3xl p-6 space-y-4">
            <h3 className="font-bold flex items-center gap-2 text-sm">
              <ShieldCheck size={16} className="text-[#10B981]" /> Anti-Phishing Security Code
            </h3>
            <p className="text-[11px] text-slate-500">This code is stamped on every automated Current email.</p>
            <input
              value={antiPhishingCodeInput}
              onChange={(e) => setAntiPhishingCodeInput(e.target.value)}
              placeholder="e.g. CURRENT-ALPHA"
              className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#00F0FF]/40"
            />
            <button
              onClick={saveAntiPhishingCode}
              className="w-full py-2.5 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 text-[10px] font-mono uppercase tracking-widest text-[#10B981]"
            >
              Save Anti-Phishing Code
            </button>
          </div>

          <div className="bg-[#111827] border border-slate-700/70 rounded-3xl p-6 space-y-4">
            <h3 className="font-bold flex items-center gap-2 text-sm">
              <Landmark size={16} className="text-[#10B981]" /> Whitelisted Address Book
            </h3>
            <p className="text-[11px] text-slate-500">New wallet or bank entries have a 48-hour security cooldown before activation.</p>

            <div className="space-y-2">
              <input value={walletLabel} onChange={(e) => setWalletLabel(e.target.value)} placeholder="Wallet label" className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]/40" />
              <input value={walletAddress} onChange={(e) => setWalletAddress(e.target.value)} placeholder="0x wallet address" className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]/40" />
              <button onClick={addWhitelistedWallet} className="w-full py-2 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 text-[10px] font-mono uppercase tracking-widest text-[#10B981]">Add Wallet</button>
            </div>

            <div className="space-y-2">
              <input value={bankLabel} onChange={(e) => setBankLabel(e.target.value)} placeholder="Bank label" className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]/40" />
              <input value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="Bank name" className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]/40" />
              <input value={bankAccount} onChange={(e) => setBankAccount(e.target.value)} placeholder="Account number" className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]/40" />
              <button onClick={addWhitelistedBank} className="w-full py-2 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 text-[10px] font-mono uppercase tracking-widest text-[#10B981]">Add Bank Account</button>
            </div>

            <div className="space-y-2 max-h-52 overflow-auto pr-1">
              {whitelistedWallets.map((wallet) => (
                <div key={wallet.id} className="p-3 bg-white/5 rounded-xl border border-white/10">
                  <p className="text-xs font-bold">{wallet.label}</p>
                  <p className="text-[10px] text-slate-500 truncate">{wallet.address}</p>
                  <p className="text-[10px] font-mono text-amber-400 uppercase tracking-wider">{formatCooldown(wallet.activeAfter)}</p>
                </div>
              ))}
              {whitelistedBanks.map((bank) => (
                <div key={bank.id} className="p-3 bg-white/5 rounded-xl border border-white/10">
                  <p className="text-xs font-bold">{bank.label}</p>
                  <p className="text-[10px] text-slate-500">{bank.bankName} • {bank.accountNumber}</p>
                  <p className="text-[10px] font-mono text-amber-400 uppercase tracking-wider">{formatCooldown(bank.activeAfter)}</p>
                </div>
              ))}
              {whitelistedWallets.length === 0 && whitelistedBanks.length === 0 && (
                <p className="text-[11px] text-slate-500">No whitelisted destinations yet.</p>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#101620] to-[#0A0E17] border border-white/10 rounded-3xl p-6 space-y-6 relative overflow-hidden">
            <h3 className="font-bold flex items-center gap-2">
              <Fingerprint size={18} className="text-[#39FF14]" /> Discovery Key
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed font-medium">
              Your recovery fragment is used to assemble your MPC signature.
            </p>
            <div className="space-y-3">
              <div className="p-4 bg-[#0A0E17] border border-white/5 rounded-2xl font-mono text-[10px] text-gray-500 break-all relative">
                {showKey ? user?.internalWallet : '•••• •••• •••• •••• •••• ••••'}
                <button 
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#00F0FF]"
                >
                  {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              <button className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-xs font-bold hover:bg-white/10 transition-all">
                Export Encrypted Vault
              </button>
            </div>
          </div>

          <div className="p-6 bg-[#101620] border border-white/5 rounded-3xl space-y-3">
            <h3 className="font-bold flex items-center gap-2 text-sm">
              <Landmark size={16} className="text-blue-400" /> Linked Nodes
            </h3>
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
               <span className="text-xs font-medium">Standard Bank SA</span>
               <span className="text-[9px] font-mono text-gray-500">ZA***8842</span>
            </div>
            <button className="w-full py-2.5 text-[10px] font-bold uppercase tracking-widest text-[#00F0FF] hover:underline">
               Add Settlement Bank
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileVault;
