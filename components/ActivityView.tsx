
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Download, ArrowUpRight, ShoppingBag, Landmark, Zap } from 'lucide-react';
import { Transaction } from '../types';

interface ActivityViewProps {
  transactions: Transaction[];
}

const ActivityView: React.FC<ActivityViewProps> = ({ transactions }) => {
  const [searchTerm, setSearchTerm] = useState('');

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

  const filteredTransactions = transactions.filter(tx => 
    tx.merchant?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.asset.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-3xl md:text-4xl tracking-tight font-['Playfair_Display'] text-[#F8F3E8]">Transaction History</h2>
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

      <div className="space-y-4">
        <div className="space-y-2">
          {filteredTransactions.map((tx, index) => (
            <motion.div
              key={tx.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className="bg-[#111827] border border-slate-700/70 rounded-2xl p-4 flex items-center justify-between hover:border-slate-500 transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] group"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                  tx.type === 'Card Payment' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' :
                  tx.type === 'Bill Payment' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                  tx.type === 'Bridge Out' ? 'bg-[#10B981]/10 border-[#10B981]/20 text-[#10B981]' :
                  'bg-[#10B981]/10 border-[#10B981]/20 text-[#10B981]'
                }`}>
                  {getTypeIcon(tx.type)}
                </div>
                <div className="flex flex-col">
                  <span className="font-semibold text-[#F8F3E8]">{tx.merchant || tx.type}</span>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                    <span>{tx.timestamp}</span>
                    <div className="w-1 h-1 rounded-full bg-slate-700" />
                    <span className={`transition-colors duration-500 ${getStatusColor(tx.status)}`}>{tx.status}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-8">
                <div className="text-right flex flex-col items-end">
                  <span className={`font-mono font-bold ${tx.type !== 'Bridge In' && tx.type !== 'Swap' ? 'text-[#F8F3E8]' : 'text-[#10B981]'}`}>
                    {tx.type !== 'Bridge In' && tx.type !== 'Swap' ? '-' : '+'} R {tx.amountZar.toLocaleString()}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    {tx.amountCrypto ? `${tx.amountCrypto} ${tx.asset}` : 'ZAR Balance'}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ActivityView;
