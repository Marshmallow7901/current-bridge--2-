
import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  Search,
  ChevronRight,
  Loader2,
  CheckCircle2,
  Send,
  User,
  Building2,
  Trash2,
  Calendar,
  ArrowLeft,
  ArrowUpRight,
  Repeat,
  Wallet,
  ShieldCheck,
  Receipt,
  X,
  Check,
  ArrowLeftRight,
  Clock,
  AlertCircle,
  Plus,
  CreditCard,
} from 'lucide-react';

import { BILLERS, BANKS, ASSET_BALANCES } from '../constants';
import {
  Biller,
  Transaction,
  Bank,
  SavedPayee,
  RecurringPayment,
  PaymentCategory,
  TransferType,
  Frequency,
  AssetBalance,
} from '../types';

interface PaymentsViewProps {
  onPayment: (tx: Transaction) => void;
  initialSavedPayees: SavedPayee[];
  onUpdatePayees: (payees: SavedPayee[]) => void;
  initialRecurring: RecurringPayment[];
  onUpdateRecurring: (recurring: RecurringPayment[]) => void;
  balances?: AssetBalance[];
}

const PaymentsView: React.FC<PaymentsViewProps> = ({
  onPayment,
  initialSavedPayees,
  onUpdatePayees,
  initialRecurring,
  onUpdateRecurring,
  balances = ASSET_BALANCES,
}) => {
  const [category, setCategory] = useState<PaymentCategory>('bills');
  const [transferType, setTransferType] = useState<TransferType | null>(null);

  const [selectedBiller, setSelectedBiller] = useState<Biller | null>(null);
  const [selectedBank, setSelectedBank] = useState<Bank | null>(null);
  const [showBankMenu, setShowBankMenu] = useState(false);

  const [amount, setAmount] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [recipientName, setRecipientName] = useState('');

  const [savePayee, setSavePayee] = useState(false);
  const [payeeLabel, setPayeeLabel] = useState('');

  const [billSearchTerm, setBillSearchTerm] = useState('');
  const [billCategoryFilter, setBillCategoryFilter] = useState<string | null>(null);

  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState<Frequency>('Monthly');
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState('');

  const [step, setStep] = useState<'browse' | 'pay' | 'confirm'>('browse');
  const [lastTxId, setLastTxId] = useState('');
  const [isPaying, setIsPaying] = useState(false);
  const [isManaging, setIsManaging] = useState(false);
  const [showRecurring, setShowRecurring] = useState(false);

  const zarBalance =
    balances.find((balance) => balance.symbol === 'ZAR')?.balance || 0;

  const numericAmount = Number(amount);
  const isInsufficient = numericAmount > zarBalance;

  const isValidAmount =
    amount.trim() !== '' &&
    Number.isFinite(numericAmount) &&
    numericAmount > 0 &&
    !isInsufficient;

  const categoriesList = ['Utilities', 'Media', 'Retail', 'Education'];

  const filteredBillers = useMemo(() => {
    return BILLERS.filter((biller) => {
      const search = billSearchTerm.toLowerCase();

      const matchesSearch =
        biller.name.toLowerCase().includes(search) ||
        biller.category.toLowerCase().includes(search);

      const matchesCategory = billCategoryFilter
        ? biller.category === billCategoryFilter
        : true;

      return matchesSearch && matchesCategory;
    });
  }, [billSearchTerm, billCategoryFilter]);

  const formatCurrency = (value: number) =>
    `R ${value.toLocaleString('en-ZA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const reset = () => {
    setStep('browse');
    setSelectedBiller(null);
    setSelectedBank(null);
    setTransferType(null);
    setAmount('');
    setAccountNumber('');
    setRecipientName('');
    setLastTxId('');
    setSavePayee(false);
    setPayeeLabel('');
    setIsRecurring(false);
    setFrequency('Monthly');
    setEndDate('');
    setBillSearchTerm('');
    setBillCategoryFilter(null);
    setShowBankMenu(false);
    setIsPaying(false);
  };

  const switchCategory = (nextCategory: PaymentCategory) => {
    reset();
    setCategory(nextCategory);
  };

  const handleSelectSaved = (payee: SavedPayee) => {
    setCategory(payee.type);
    setTransferType(payee.transferType || null);
    setAccountNumber(payee.accountNumber);
    setRecipientName(payee.recipientName || '');

    if (payee.billerId) {
      const biller = BILLERS.find((item) => item.id === payee.billerId);
      setSelectedBiller(biller || null);
    } else {
      setSelectedBiller(null);
    }

    if (payee.bankId) {
      const bank = BANKS.find((item) => item.id === payee.bankId);
      setSelectedBank(bank || null);
    } else {
      setSelectedBank(null);
    }

    setStep('pay');
  };

  const deleteSaved = (
    event: React.MouseEvent<HTMLButtonElement>,
    id: string
  ) => {
    event.stopPropagation();
    onUpdatePayees(initialSavedPayees.filter((payee) => payee.id !== id));
  };

  const cancelRecurring = (id: string) => {
    onUpdateRecurring(
      initialRecurring.filter((payment) => payment.id !== id)
    );
  };

  const handlePay = () => {
    if (!isValidAmount || isPaying) return;
    if (transferType === 'external' && !selectedBank) return;
    if (!accountNumber.trim()) return;

    setIsPaying(true);

    const txId =
      (transferType
        ? transferType === 'internal'
          ? 'INT-'
          : 'EXT-'
        : 'BILL-') +
      Math.random().toString(16).slice(2, 10).toUpperCase();

    setTimeout(() => {
      let currentPayeeId = '';

      if (savePayee) {
        currentPayeeId = Math.random().toString(36).slice(2, 11);

        const newPayee: SavedPayee = {
          id: currentPayeeId,
          label:
            payeeLabel ||
            recipientName ||
            selectedBiller?.name ||
            'Saved Payee',
          accountNumber,
          type: category,
          transferType: transferType || undefined,
          billerId: selectedBiller?.id,
          bankId: selectedBank?.id,
          recipientName,
        };

        onUpdatePayees([newPayee, ...initialSavedPayees]);
      }

      if (isRecurring) {
        const newRecurring: RecurringPayment = {
          id: 'REC-' + Math.random().toString(36).slice(2, 7),
          label:
            payeeLabel ||
            recipientName ||
            selectedBiller?.name ||
            'Scheduled Payment',
          amount: numericAmount,
          frequency,
          startDate,
          endDate: endDate || undefined,
          nextDate: startDate,
          payeeId: currentPayeeId || undefined,
          billerId: selectedBiller?.id,
          type: category,
        };

        onUpdateRecurring([newRecurring, ...initialRecurring]);
      }

      const transactionType: Transaction['type'] = transferType
        ? transferType === 'internal'
          ? 'Internal Transfer'
          : 'External Transfer'
        : 'Bill Payment';

      const newTransaction: Transaction = {
        id: Math.random().toString(36).slice(2, 11),
        asset: 'ZAR',
        type: transactionType,
        amountZar: numericAmount,
        status: 'Processing',
        timestamp: new Date().toLocaleString(),
        txHash: txId,
        merchant:
          selectedBiller?.name ||
          recipientName ||
          (transferType === 'internal' ? 'Peer Transfer' : 'Bank Deposit'),
        recipientAccount: accountNumber,
        recipientBank: selectedBank?.name,
      };

      onPayment(newTransaction);

      setLastTxId(txId);
      setStep('confirm');
      setIsPaying(false);
    }, 900);
  };

  const inputClass =
    'w-full min-h-[46px] bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50';

  const labelClass =
    'block text-xs font-semibold text-slate-600 mb-2';

  const panelClass =
    'bg-white border border-slate-200 rounded-2xl shadow-sm';

  const sectionTitleClass =
    'text-base font-bold text-slate-900';

  const secondaryTextClass =
    'text-sm text-slate-500';

  const primaryButtonClass =
    'w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition disabled:opacity-50 disabled:cursor-not-allowed';

  // --------------------------------------------------
  // PAYMENT CONFIRMATION
  // --------------------------------------------------

  if (step === 'confirm') {
    return (
      <div className="max-w-2xl mx-auto py-4 sm:py-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${panelClass} overflow-hidden`}
        >
          <div className="p-7 sm:p-10 text-center border-b border-slate-100">
            <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center">
              <CheckCircle2 size={34} className="text-blue-600" />
            </div>

            <h2 className="text-2xl font-bold text-slate-900">
              Payment request recorded
            </h2>

            <p className="text-sm text-slate-500 mt-2 max-w-sm mx-auto">
              Your payment request has been added to your account activity.
            </p>

            <div className="mt-7">
              <p className="text-sm text-slate-500">Payment amount</p>
              <p className="text-3xl sm:text-4xl font-bold text-slate-900 mt-1 tabular-nums">
                {formatCurrency(numericAmount)}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 mt-5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-100 text-amber-700 text-xs font-semibold">
              <Clock size={14} />
              Processing
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex justify-between gap-4">
              <span className="text-sm text-slate-500">Recipient</span>
              <span className="text-sm text-slate-900 font-semibold text-right">
                {selectedBiller?.name || recipientName || 'Payment recipient'}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-sm text-slate-500">Account reference</span>
              <span className="text-sm text-slate-900 font-medium text-right break-all">
                {accountNumber}
              </span>
            </div>

            {selectedBank && (
              <div className="flex justify-between gap-4">
                <span className="text-sm text-slate-500">Bank</span>
                <span className="text-sm text-slate-900 font-medium text-right">
                  {selectedBank.name}
                </span>
              </div>
            )}

            <div className="flex justify-between gap-4">
              <span className="text-sm text-slate-500">Reference number</span>
              <span className="text-sm text-blue-600 font-mono text-right">
                {lastTxId}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-sm text-slate-500">Date</span>
              <span className="text-sm text-slate-900 text-right">
                {new Date().toLocaleString('en-ZA')}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
              <div className="flex gap-2">
                <AlertCircle size={17} className="text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-800 leading-relaxed">
                  This is a payment request recorded in the current application
                  preview. No external bank or biller payment has been executed.
                  A connected payment service is required to move funds.
                </p>
              </div>
            </div>

            <button
              onClick={reset}
              className={primaryButtonClass}
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // --------------------------------------------------
  // MAIN PAYMENT VIEW
  // --------------------------------------------------

  return (
    <div className="max-w-6xl mx-auto space-y-6 md:space-y-8 pb-10">

      {/* HEADER */}

      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2 text-blue-600">
            <Wallet size={17} />
            <span className="text-xs font-semibold uppercase tracking-wider">
              Account services
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Payments & transfers
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Send money, pay bills and manage scheduled payment instructions.
          </p>
        </div>

        <button
          onClick={() => setShowRecurring(!showRecurring)}
          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition shadow-sm"
        >
          <Calendar size={16} />
          Scheduled payments
          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs">
            {initialRecurring.length}
          </span>
        </button>
      </div>

      {/* BALANCE CARD */}

      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Wallet size={17} />
              Available ZAR balance
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-3 tabular-nums">
              {formatCurrency(zarBalance)}
            </h2>

            <p className="text-xs text-slate-400 mt-2">
              Based on your displayed account balance
            </p>
          </div>

          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <ShieldCheck size={23} />
          </div>
        </div>
      </div>

      {/* CATEGORY SELECTOR */}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={() => switchCategory('bills')}
          className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition ${
            category === 'bills'
              ? 'bg-blue-50/70 border-blue-200'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
            category === 'bills'
              ? 'bg-blue-100 text-blue-700'
              : 'bg-slate-100 text-slate-500'
          }`}>
            <Receipt size={20} />
          </div>

          <div>
            <p className="font-semibold text-sm text-slate-900">Pay a bill</p>
            <p className="text-xs text-slate-500 mt-1">
              Utilities, services and more
            </p>
          </div>

          <ChevronRight size={18} className="ml-auto text-slate-400" />
        </button>

        <button
          onClick={() => switchCategory('send')}
          className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition ${
            category === 'send'
              ? 'bg-blue-50/70 border-blue-200'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
            category === 'send'
              ? 'bg-blue-100 text-blue-700'
              : 'bg-slate-100 text-slate-500'
          }`}>
            <Send size={20} />
          </div>

          <div>
            <p className="font-semibold text-sm text-slate-900">Send money</p>
            <p className="text-xs text-slate-500 mt-1">
              Transfer to people or banks
            </p>
          </div>

          <ChevronRight size={18} className="ml-auto text-slate-400" />
        </button>
      </div>

      {/* SAVED RECIPIENTS */}

      {initialSavedPayees.length > 0 && step === 'browse' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className={sectionTitleClass}>Saved recipients</h3>
              <p className="text-xs text-slate-500 mt-1">
                Quickly access people and businesses you pay often.
              </p>
            </div>

            <button
              onClick={() => setIsManaging(!isManaging)}
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              {isManaging ? 'Done' : 'Manage'}
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-2">
            {initialSavedPayees.map((payee) => (
              <div key={payee.id} className="relative flex-shrink-0 w-36">
                <button
                  onClick={() => !isManaging && handleSelectSaved(payee)}
                  disabled={isManaging}
                  className="w-full p-4 rounded-2xl bg-white border border-slate-200 hover:border-blue-200 hover:shadow-sm transition text-center"
                >
                  <div className="w-11 h-11 mx-auto rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                    {payee.type === 'bills' ? (
                      <Receipt size={21} />
                    ) : payee.transferType === 'internal' ? (
                      <User size={21} />
                    ) : (
                      <Building2 size={21} />
                    )}
                  </div>

                  <p className="text-sm font-semibold text-slate-900 mt-3 truncate">
                    {payee.label}
                  </p>

                  <p className="text-xs text-slate-400 mt-1 truncate">
                    {payee.accountNumber}
                  </p>
                </button>

                {isManaging && (
                  <button
                    onClick={(event) => deleteSaved(event, payee.id)}
                    className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-red-500 text-white flex items-center justify-center shadow-md"
                    aria-label={`Delete ${payee.label}`}
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SCHEDULED PAYMENTS */}

      <AnimatePresence>
        {showRecurring && (
          <motion.section
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`${panelClass} p-5 sm:p-6 overflow-hidden`}
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className={sectionTitleClass}>Scheduled payments</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Manage your saved recurring payment instructions.
                </p>
              </div>

              <button
                onClick={() => setShowRecurring(false)}
                className="text-slate-400 hover:text-slate-700"
                aria-label="Close scheduled payments"
              >
                <X size={19} />
              </button>
            </div>

            {initialRecurring.length === 0 ? (
              <div className="py-8 text-center">
                <Calendar size={28} className="mx-auto text-slate-300 mb-3" />
                <p className="text-sm text-slate-500">
                  You don't have any scheduled payments yet.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {initialRecurring.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                        <Repeat size={18} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {payment.label}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {payment.frequency} · Next date: {payment.nextDate}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <span className="font-semibold text-slate-900">
                        {formatCurrency(payment.amount)}
                      </span>

                      <button
                        onClick={() => cancelRecurring(payment.id)}
                        className="text-xs font-semibold text-red-600 hover:text-red-700"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-100">
              <p className="text-xs text-amber-800">
                Scheduled payments are saved instructions. Automatic future
                execution requires a connected payment service.
              </p>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* BROWSE PAYMENT OPTIONS */}

      {step === 'browse' && (
        <AnimatePresence mode="wait">
          <motion.div
            key={category}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-5"
          >
            {category === 'send' ? (
              <>
                <div>
                  <h3 className={sectionTitleClass}>
                    Choose a transfer method
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Select where you want to send money.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button
                    onClick={() => {
                      setTransferType('internal');
                      setStep('pay');
                    }}
                    className="p-5 sm:p-6 text-left rounded-2xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-sm transition"
                  >
                    <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-5">
                      <User size={22} />
                    </div>

                    <h3 className="text-base font-semibold text-slate-900">
                      Current Bridge transfer
                    </h3>

                    <p className="text-sm text-slate-500 mt-2">
                      Send money to another Current Bridge user.
                    </p>

                    <div className="flex items-center gap-2 mt-5 text-blue-600 text-sm font-semibold">
                      Continue <ArrowUpRight size={16} />
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setTransferType('external');
                      setStep('pay');
                    }}
                    className="p-5 sm:p-6 text-left rounded-2xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-sm transition"
                  >
                    <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5">
                      <Building2 size={22} />
                    </div>

                    <h3 className="text-base font-semibold text-slate-900">
                      Bank transfer
                    </h3>

                    <p className="text-sm text-slate-500 mt-2">
                      Send money to an external South African bank account.
                    </p>

                    <div className="flex items-center gap-2 mt-5 text-blue-600 text-sm font-semibold">
                      Continue <ArrowUpRight size={16} />
                    </div>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className={sectionTitleClass}>Choose a biller</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Find the company or service you want to pay.
                    </p>
                  </div>

                  <span className="text-xs text-slate-500">
                    {filteredBillers.length} available
                  </span>
                </div>

                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    placeholder="Search companies or services..."
                    value={billSearchTerm}
                    onChange={(event) => setBillSearchTerm(event.target.value)}
                    className={`${inputClass} pl-11`}
                  />
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1">
                  <button
                    onClick={() => setBillCategoryFilter(null)}
                    className={`flex-shrink-0 px-4 py-2 rounded-lg text-xs font-semibold transition ${
                      !billCategoryFilter
                        ? 'bg-blue-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    All
                  </button>

                  {categoriesList.map((item) => (
                    <button
                      key={item}
                      onClick={() =>
                        setBillCategoryFilter(
                          billCategoryFilter === item ? null : item
                        )
                      }
                      className={`flex-shrink-0 px-4 py-2 rounded-lg text-xs font-semibold transition ${
                        billCategoryFilter === item
                          ? 'bg-blue-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                {filteredBillers.length === 0 ? (
                  <div className={`${panelClass} py-12 text-center`}>
                    <Search size={27} className="mx-auto text-slate-300 mb-3" />
                    <p className="text-sm text-slate-500">
                      No matching billers found.
                    </p>
                    <button
                      onClick={() => {
                        setBillSearchTerm('');
                        setBillCategoryFilter(null);
                      }}
                      className="text-xs font-semibold text-blue-600 mt-3"
                    >
                      Clear filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {filteredBillers.map((biller) => (
                      <button
                        key={biller.id}
                        onClick={() => {
                          setSelectedBiller(biller);
                          setTransferType(null);
                          setStep('pay');
                        }}
                        className="flex items-center gap-4 p-4 rounded-xl bg-white border border-slate-200 hover:border-blue-200 hover:shadow-sm transition text-left group"
                      >
                        <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-xl shrink-0">
                          {biller.icon}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition truncate">
                            {biller.name}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {biller.category}
                          </p>
                        </div>

                        <ChevronRight
                          size={18}
                          className="text-slate-300 group-hover:text-blue-600"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      )}

      {/* PAYMENT FORM */}

      {step === 'pay' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${panelClass} p-5 sm:p-7 max-w-2xl mx-auto`}
        >
          <button
            onClick={reset}
            className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition mb-6"
          >
            <ArrowLeft size={16} />
            Back to payments
          </button>

          <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 text-xl shrink-0">
              {selectedBiller?.icon ||
                (transferType === 'internal' ? (
                  <User size={23} />
                ) : (
                  <Building2 size={23} />
                ))}
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {selectedBiller?.name ||
                  (transferType === 'internal'
                    ? 'Current Bridge transfer'
                    : 'Bank transfer')}
              </h3>

              <p className="text-xs text-slate-500 mt-1">
                {selectedBiller?.category || 'Money transfer'}
              </p>
            </div>
          </div>

          {/* AVAILABLE BALANCE */}

          <div className="flex items-center justify-between gap-3 p-4 mt-5 rounded-xl bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-3">
              <Wallet size={18} className="text-blue-600" />
              <span className="text-sm text-slate-600">
                Available balance
              </span>
            </div>

            <span className="text-sm font-bold text-slate-900">
              {formatCurrency(zarBalance)}
            </span>
          </div>

          <div className="space-y-5 mt-6">

            {/* RECIPIENT */}

            {!selectedBiller && (
              <div>
                <label className={labelClass}>Recipient name</label>

                <input
                  type="text"
                  value={recipientName}
                  onChange={(event) => setRecipientName(event.target.value)}
                  placeholder="Enter recipient's name"
                  className={inputClass}
                />
              </div>
            )}

            {/* BANK */}

            {transferType === 'external' && (
              <div className="relative">
                <label className={labelClass}>Select bank</label>

                <button
                  type="button"
                  onClick={() => setShowBankMenu(!showBankMenu)}
                  className={`${inputClass} flex items-center justify-between text-left`}
                >
                  <span className="flex items-center gap-3">
                    {selectedBank ? (
                      <>
                        <span
                          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                          style={{ backgroundColor: selectedBank.color }}
                        >
                          {selectedBank.logo}
                        </span>
                        <span>{selectedBank.name}</span>
                      </>
                    ) : (
                      <span className="text-slate-400">
                        Choose recipient's bank
                      </span>
                    )}
                  </span>

                  <ChevronRight
                    size={17}
                    className={`text-slate-400 transition-transform ${
                      showBankMenu ? 'rotate-90' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {showBankMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className="absolute top-full left-0 right-0 mt-2 z-50 rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden max-h-64 overflow-y-auto"
                    >
                      {BANKS.map((bank) => (
                        <button
                          key={bank.id}
                          type="button"
                          onClick={() => {
                            setSelectedBank(bank);
                            setShowBankMenu(false);
                          }}
                          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 transition"
                        >
                          <span
                            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                            style={{ backgroundColor: bank.color }}
                          >
                            {bank.logo}
                          </span>

                          {bank.name}

                          {selectedBank?.id === bank.id && (
                            <Check size={16} className="ml-auto text-blue-600" />
                          )}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* ACCOUNT REFERENCE */}

            <div>
              <label className={labelClass}>
                {transferType === 'internal'
                  ? 'Recipient Current Bridge account'
                  : 'Account number / reference'}
              </label>

              <input
                type="text"
                value={accountNumber}
                onChange={(event) => setAccountNumber(event.target.value)}
                placeholder={
                  transferType === 'internal'
                    ? 'Enter recipient account'
                    : 'Enter account number or bill reference'
                }
                className={inputClass}
              />
            </div>

            {/* AMOUNT */}

            <div>
              <label className={labelClass}>Payment amount</label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-semibold">
                  R
                </span>

                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  placeholder="0.00"
                  className={`${inputClass} pl-10 text-lg font-semibold`}
                />
              </div>

              {isInsufficient && (
                <p className="flex items-center gap-2 text-xs text-red-600 mt-2">
                  <AlertCircle size={14} />
                  Insufficient funds. Available balance: {formatCurrency(zarBalance)}.
                </p>
              )}

              {amount && (!Number.isFinite(numericAmount) || numericAmount <= 0) && (
                <p className="text-xs text-red-600 mt-2">
                  Enter an amount greater than zero.
                </p>
              )}
            </div>

            {/* SAVE RECIPIENT */}

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={savePayee}
                  onChange={(event) => setSavePayee(event.target.checked)}
                  className="w-4 h-4 accent-blue-600"
                />

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Save this recipient
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Keep their details for future payments.
                  </p>
                </div>
              </label>

              {savePayee && (
                <input
                  type="text"
                  value={payeeLabel}
                  onChange={(event) => setPayeeLabel(event.target.value)}
                  placeholder="Give this recipient a name"
                  className={`${inputClass} mt-4`}
                />
              )}
            </div>

            {/* RECURRING PAYMENT */}

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isRecurring}
                  onChange={(event) => setIsRecurring(event.target.checked)}
                  className="w-4 h-4 accent-blue-600"
                />

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Set up a recurring payment
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Save a schedule for this payment.
                  </p>
                </div>
              </label>

              {isRecurring && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                  <div>
                    <label className={labelClass}>Frequency</label>

                    <select
                      value={frequency}
                      onChange={(event) =>
                        setFrequency(event.target.value as Frequency)
                      }
                      className={inputClass}
                    >
                      <option value="Daily">Daily</option>
                      <option value="Weekly">Weekly</option>
                      <option value="Monthly">Monthly</option>
                      <option value="Yearly">Yearly</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Start date</label>

                    <input
                      type="date"
                      value={startDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(event) => setStartDate(event.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>End date (optional)</label>

                    <input
                      type="date"
                      value={endDate}
                      min={startDate}
                      onChange={(event) => setEndDate(event.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <p className="sm:col-span-2 text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg p-3">
                    This saves a recurring payment instruction. Automatic
                    execution requires a connected payment service.
                  </p>
                </div>
              )}
            </div>

            {/* PAYMENT SUMMARY */}

            {isValidAmount && (
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Payment amount</span>
                  <span className="text-slate-900 font-semibold">
                    {formatCurrency(numericAmount)}
                  </span>
                </div>

                <div className="flex justify-between text-sm mt-3">
                  <span className="text-slate-600">Estimated remaining balance</span>
                  <span className="text-blue-700 font-semibold">
                    {formatCurrency(zarBalance - numericAmount)}
                  </span>
                </div>
              </div>
            )}

            {/* SUBMIT */}

            <button
              onClick={handlePay}
              disabled={
                isPaying ||
                !isValidAmount ||
                !accountNumber.trim() ||
                (transferType === 'external' && !selectedBank) ||
                (isRecurring && (!startDate || (endDate && endDate < startDate)))
              }
              className={primaryButtonClass}
            >
              {isPaying ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Recording request...
                </>
              ) : (
                <>
                  <ShieldCheck size={18} />
                  Review payment request
                </>
              )}
            </button>

            <p className="text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <ShieldCheck size={13} />
              Check recipient and account details before proceeding.
            </p>

          </div>
        </motion.div>
      )}
    </div>
  );
};

export default PaymentsView;
