
import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Download,
  ArrowUpRight,
  ArrowDownLeft,
  ShoppingBag,
  Landmark,
  Zap,
  ArrowLeftRight,
  ReceiptText,
  Clock3,
  X,
} from 'lucide-react';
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

      if (parsed.toDateString() === today.toDateString()) return 'Today';
      if (parsed.toDateString() === yesterday.toDateString()) return 'Yesterday';

      return parsed.toLocaleDateString('en-ZA', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }

    if (timestamp.includes(',')) return timestamp.split(',')[0].trim();
    if (timestamp.includes(' ')) return timestamp.split(' ')[0].trim();

    return 'Recent';
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Card Payment':
        return <ShoppingBag size={19} />;

      case 'Bill Payment':
        return <Zap size={19} />;

      case 'Bridge Out':
        return <ArrowUpRight size={19} />;

      case 'Bridge In':
        return <ArrowDownLeft size={19} />;

      case 'Swap':
        return <ArrowLeftRight size={19} />;

      default:
        return <Landmark size={19} />;
    }
  };

  const getTypeStyle = (type: string) => {
    switch (type) {
      case 'Card Payment':
        return 'bg-orange-50 text-orange-600 border-orange-100';

      case 'Bill Payment':
        return 'bg-amber-50 text-amber-600 border-amber-100';

      case 'Bridge Out':
        return 'bg-blue-50 text-blue-600 border-blue-100';

      case 'Bridge In':
        return 'bg-emerald-50 text-emerald-600 border-emerald-100';

      case 'Swap':
        return 'bg-violet-50 text-violet-600 border-violet-100';

      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Settled':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';

      case 'Processing':
        return 'bg-amber-50 text-amber-700 border-amber-100';

      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const filteredTransactions = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return transactions;

    return transactions.filter((tx) =>
      tx.merchant?.toLowerCase().includes(query) ||
      tx.type.toLowerCase().includes(query) ||
      tx.asset.toLowerCase().includes(query) ||
      tx.status.toLowerCase().includes(query)
    );
  }, [transactions, searchTerm]);

  const groupedTransactions = useMemo(() => {
    return filteredTransactions.reduce((acc, tx) => {
      const key = getDateLabel(tx.timestamp);

      if (!acc[key]) acc[key] = [];

      acc[key].push(tx);

      return acc;
    }, {} as Record<string, Transaction[]>);
  }, [filteredTransactions]);

  const totalTransactions = transactions.length;

  const settledTransactions = transactions.filter(
    (tx) => tx.status === 'Settled'
  ).length;

  const processingTransactions = transactions.filter(
    (tx) => tx.status === 'Processing'
  ).length;

  const handleExport = () => {
    if (filteredTransactions.length === 0) return;

    const escapeCSV = (value: string | number) =>
      `"${String(value).replace(/"/g, '""')}"`;

    const headers = [
      'Date',
      'Description',
      'Type',
      'Asset',
      'Crypto Amount',
      'ZAR Amount',
      'Status',
    ];

    const rows = filteredTransactions.map((tx) => [
      tx.timestamp,
      tx.merchant || tx.type,
      tx.type,
      tx.asset,
      tx.amountCrypto ?? '',
      tx.amountZar,
      tx.status,
    ]);

    const csv = [
      headers.map(escapeCSV).join(','),
      ...rows.map((row) => row.map(escapeCSV).join(',')),
    ].join('\n');

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `current-bridge-transactions-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const isIncoming = (type: string) =>
    type === 'Bridge In' || type === 'Swap';

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 md:space-y-8">

      {/* Page heading */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
            <ReceiptText size={16} />
            <span>Account activity</span>
          </div>

          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
            Transaction history
          </h2>

          <p className="text-sm text-slate-500 max-w-md">
            View and manage your recent account transactions in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={filteredTransactions.length === 0}
          className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download size={17} />
          Export transactions
        </button>

      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500 font-medium">
              Total transactions
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <ReceiptText size={18} />
            </div>
          </div>

          <p className="text-2xl font-bold text-slate-900 mt-3 tabular-nums">
            {totalTransactions}
          </p>

          <p className="text-xs text-slate-400 mt-1">
            All recorded activity
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500 font-medium">
              Completed
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ArrowDownLeft size={18} />
            </div>
          </div>

          <p className="text-2xl font-bold text-slate-900 mt-3 tabular-nums">
            {settledTransactions}
          </p>

          <p className="text-xs text-slate-400 mt-1">
            Successfully settled
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500 font-medium">
              Processing
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock3 size={18} />
            </div>
          </div>

          <p className="text-2xl font-bold text-slate-900 mt-3 tabular-nums">
            {processingTransactions}
          </p>

          <p className="text-xs text-slate-400 mt-1">
            Awaiting completion
          </p>
        </div>

      </div>

      {/* Transaction list */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

        <div className="p-4 md:p-5 border-b border-slate-100">

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

            <div>
              <h3 className="text-base font-bold text-slate-900">
                All transactions
              </h3>

              <p className="text-xs text-slate-500 mt-1">
                {filteredTransactions.length} transaction
                {filteredTransactions.length === 1 ? '' : 's'} found
              </p>
            </div>

            <div className="relative w-full sm:w-72">

              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X size={15} />
                </button>
              )}

            </div>

          </div>
        </div>

        <div className="p-3 sm:p-5 space-y-6">

          {Object.keys(groupedTransactions).length === 0 && (

            <div className="py-14 px-5 text-center">

              <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400">
                <Search size={23} />
              </div>

              <h3 className="text-base font-semibold text-slate-900 mt-4">
                No transactions found
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                {searchTerm
                  ? 'Try another search term or clear your search.'
                  : 'Your account activity will appear here.'}
              </p>

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  Clear search
                </button>
              )}

            </div>

          )}

          {Object.entries<Transaction[]>(groupedTransactions).map(([group, items]) => (

            <section key={group} className="space-y-3">

              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-slate-500">
                  {group}
                </span>
                <div className="flex-1 h-px bg-slate-100" />
                <span className="text-xs text-slate-400">
                  {items.length}
                </span>
              </div>

              <div className="space-y-2">

                {items.map((tx, index) => (

                  <motion.div
                    key={tx.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.025, 0.2) }}
                    className="flex items-center justify-between gap-3 p-3 sm:p-4 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/70 transition-all"
                  >

                    {/* Transaction information */}
                    <div className="flex items-center gap-3 min-w-0">

                      <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl border flex items-center justify-center shrink-0 ${getTypeStyle(tx.type)}`}>
                        {getTypeIcon(tx.type)}
                      </div>

                      <div className="min-w-0">

                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {tx.merchant || tx.type}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1">

                          <span className="text-xs text-slate-500">
                            {tx.type}
                          </span>

                          <span className="w-1 h-1 rounded-full bg-slate-300" />

                          <span className="text-xs text-slate-400">
                            {tx.timestamp}
                          </span>

                        </div>

                        <span className={`inline-flex items-center mt-1.5 px-2 py-0.5 rounded-full border text-[10px] font-semibold ${getStatusStyle(tx.status)}`}>
                          {tx.status}
                        </span>

                      </div>

                    </div>

                    {/* Transaction amount */}
                    <div className="text-right shrink-0">

                      <p className={`text-sm font-bold tabular-nums ${
                        isIncoming(tx.type)
                          ? 'text-emerald-600'
                          : 'text-slate-900'
                      }`}>
                        {isIncoming(tx.type) ? '+' : '-'} R{' '}
                        {tx.amountZar.toLocaleString('en-ZA', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>

                      <p className="text-xs text-slate-400 mt-1">
                        {tx.amountCrypto
                          ? `${tx.amountCrypto} ${tx.asset}`
                          : 'ZAR balance'}
                      </p>

                    </div>

                  </motion.div>

                ))}

              </div>

            </section>

          ))}

        </div>

        {filteredTransactions.length > 0 && (
          <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/60">
            <p className="text-xs text-slate-500 text-center">
              Showing {filteredTransactions.length} of {totalTransactions} transactions
            </p>
          </div>
        )}

      </div>

    </div>
  );
};

export default ActivityStream;
