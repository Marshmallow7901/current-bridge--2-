
import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Download, ArrowUpRight, ShoppingBag, Landmark, Zap } from 'lucide-react';
import { Transaction } from '../types';

interface ActivityStreamProps {
  transactions: Transaction[];
}

const ActivityStream: React.FC<ActivityStreamProps> = ({ transactions }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const getDateLabel = (timestamp: string) => {
    const parsed = new Date(timestamp);
    if (!Number.isNaN(parsed.getTime())) {
      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);

      const isToday = parsed.toDateString() === today.toDateString();
      const isYesterday = parsed.toDateString() === yesterday.toDateString();

      if (isToday) return 'Today';
      if (isYesterday) return 'Yesterday';
      return parsed.toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short' });
    }

    if (timestamp.includes(',')) return timestamp.split(',')[0].trim();
    if (timestamp.includes(' ')) return timestamp.split(' ')[0].trim();
    return 'Recent';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Settled': return 'text-[#10B981]';
      case 'Processing': return 'text-amber-400';
      default: return 'text-slate-500';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Card Payment': return <ShoppingBag size={20} />;
      case 'Bill Payment': return <Zap size={20} />;
      case 'Bridge Out': return <ArrowUpRight size={20} />;
      default: return <Landmark size={20} />;
    }
  };

  const filteredTransactions = useMemo(
    () => transactions.filter(tx => 
      tx.merchant?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.asset.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    [transactions, searchTerm]
  );

  const groupedTransactions = useMemo(() => {
    return filteredTransactions.reduce((acc, tx) => {
      const key = getDateLabel(tx.timestamp);
      if (!acc[key]) acc[key] = [];
      acc[key].push(tx);
      return acc;
    }, {} as Record<string, Transaction[]>);
  }, [filteredTransactions]);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-3xl md:text-4xl tracking-tight font-display text-[var(--text-primary)]">Transaction History</h2>
          <p className="text-sm text-slate-400">Complete movement log across bridge, wallet, and bank rails.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#10B981] transition-colors" />
            <input 
              type="text" 
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-[#0F1725] border border-slate-700/80 rounded-xl focus:outline-none focus:border-[#10B981]/60 text-sm w-[280px] text-slate-100 transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-[#0F1725] border border-slate-700 rounded-xl text-sm font-semibold text-slate-200 hover:border-slate-500 transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]">
            <Download size={16} /> Export
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {Object.keys(groupedTransactions).length === 0 && (
          <div className="glass-panel rounded-2xl border border-white/10 p-8 text-center">
            <p className="text-base font-semibold text-white">No transactions found</p>
            <p className="text-sm text-slate-400 mt-1">Try a different search term or clear your filter.</p>
          </div>
        )}

        {Object.entries(groupedTransactions).map(([group, items]) => (
          <section key={group} className="space-y-2">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] font-mono text-slate-500 px-1">
              <span>{group}</span>
              <span className="w-full h-px bg-white/10" />
            </div>

            <div className="space-y-2">
              {items.map((tx, index) => (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="glass-panel rounded-2xl px-4 py-3.5 flex items-center justify-between group relative overflow-hidden border border-white/10"
                >
                  <div className="absolute left-0 top-0 w-1 h-full bg-[var(--accent-lime)] opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="flex items-center gap-4 min-w-0">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center border shrink-0 ${
                      tx.type === 'Card Payment' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' :
                      tx.type === 'Bill Payment' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                      tx.type === 'Bridge Out' ? 'bg-[#10B981]/10 border-[#10B981]/20 text-[#10B981]' :
                      'bg-[#10B981]/10 border-[#10B981]/20 text-[#10B981]'
                    }`}>
                      {getTypeIcon(tx.type)}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-semibold text-[#F8F3E8] truncate">{tx.merchant || tx.type}</span>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500 mt-0.5">
                        <span className="truncate">{tx.timestamp}</span>
                        <div className="w-1 h-1 rounded-full bg-slate-700 shrink-0" />
                        <span className={`px-2 py-0.5 rounded-full border text-[9px] uppercase tracking-wider ${
                          tx.status === 'Settled' ? 'border-[#10B981]/35 bg-[#10B981]/10 text-[#10B981]' :
                          tx.status === 'Processing' ? 'border-amber-400/35 bg-amber-400/10 text-amber-400' :
                          'border-slate-500/35 bg-slate-500/10 text-slate-400'
                        }`}>
                          {tx.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right flex flex-col items-end ml-3">
                    <span className={`tabular-nums font-mono font-bold text-sm ${tx.type !== 'Bridge In' && tx.type !== 'Swap' ? 'text-[var(--text-primary)]' : 'text-cyber-lime drop-shadow-[0_0_8px_rgba(204,255,0,0.3)]'}`}>
                      {tx.type !== 'Bridge In' && tx.type !== 'Swap' ? '-' : '+'} R {tx.amountZar.toLocaleString()}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 mt-0.5">
                      {tx.amountCrypto ? `${tx.amountCrypto} ${tx.asset}` : 'ZAR Balance'}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

export default ActivityStream;
