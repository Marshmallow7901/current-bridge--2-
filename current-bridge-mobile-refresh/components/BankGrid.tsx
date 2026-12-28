import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Landmark } from 'lucide-react';
import type { Bank } from '../types';
import { BANKS } from '../constants';

interface BankGridProps {
  selectedBank: Bank | null;
  onSelectBank: (bank: Bank) => void;
}

const BankGrid: React.FC<BankGridProps> = ({ selectedBank, onSelectBank }) => {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5"
      role="group"
      aria-label="Choose your bank"
    >
      {BANKS.map((bank, index) => {
        const isSelected = selectedBank?.id === bank.id;

        return (
          <motion.button
            key={bank.id}
            type="button"
            onClick={() => onSelectBank(bank)}
            aria-pressed={isSelected}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.22,
              delay: reduceMotion ? 0 : Math.min(index * 0.035, 0.2),
            }}
            whileHover={reduceMotion ? undefined : { y: -2 }}
            whileTap={reduceMotion ? undefined : { scale: 0.985 }}
            className={[
              'group relative flex min-h-[116px] flex-col items-center justify-center gap-3',
              'rounded-2xl border px-3 py-4 text-center',
              'transition-colors duration-200',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950',
              isSelected
                ? 'border-cyan-400/70 bg-cyan-400/[0.08] shadow-[0_8px_28px_rgba(34,211,238,0.08)]'
                : 'border-slate-700/70 bg-slate-900/70 hover:border-slate-500 hover:bg-slate-800/90',
            ].join(' ')}
          >
            <span
              className={[
                'flex h-12 w-12 items-center justify-center rounded-2xl',
                'text-lg font-bold text-white shadow-sm',
                'ring-1 ring-white/10',
                'transition-transform duration-200',
                reduceMotion ? '' : 'group-hover:scale-[1.04]',
              ].join(' ')}
              style={{ backgroundColor: bank.color || '#334155' }}
              aria-hidden="true"
            >
              {bank.logo || <Landmark size={21} />}
            </span>

            <span
              className={[
                'max-w-full text-sm font-semibold leading-tight',
                isSelected ? 'text-cyan-300' : 'text-slate-200 group-hover:text-white',
              ].join(' ')}
            >
              {bank.name}
            </span>

            {isSelected && (
              <span className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-cyan-400 text-slate-950 shadow-sm">
                <Check size={12} strokeWidth={3} />
              </span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
};

export default BankGrid;
