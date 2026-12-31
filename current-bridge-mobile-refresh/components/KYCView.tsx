import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, Building2, Check, CheckCircle2, FileCheck2,
  FileText, Info, LockKeyhole, ShieldCheck, UploadCloud, UserRound, X,
} from 'lucide-react';
import type { User as UserType } from '../types';

interface KYCViewProps {
  user: UserType;
  onComplete: (status: 'pending') => void;
}

type VerificationType = 'individual' | 'business';
type DocumentKey = 'identity' | 'address' | 'selfie';

const DOCUMENTS: Record<VerificationType, { key: DocumentKey; title: string; description: string }[]> = {
  individual: [
    { key: 'identity', title: 'Identity document', description: 'South African ID or valid passport' },
    { key: 'address', title: 'Proof of address', description: 'Recent utility bill or bank statement' },
    { key: 'selfie', title: 'Face verification', description: 'A clear, recent photo of yourself' },
  ],
  business: [
    { key: 'identity', title: 'Company registration', description: 'CIPC registration certificate' },
    { key: 'address', title: 'Business address', description: 'Recent proof of registered business address' },
    { key: 'selfie', title: 'Ownership information', description: 'Documents identifying directors and beneficial owners' },
  ],
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

const KYCView: React.FC<KYCViewProps> = ({ user, onComplete }) => {
  const [step, setStep] = useState<'choose' | 'upload' | 'review'>(user.kycStatus === 'pending' ? 'review' : 'choose');
  const [tier, setTier] = useState<VerificationType>('individual');
  const [files, setFiles] = useState<Partial<Record<DocumentKey, File>>>({});
  const [error, setError] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const fileInputRefs = useRef<Partial<Record<DocumentKey, HTMLInputElement | null>>>({});

  const requiredDocuments = DOCUMENTS[tier];
  const uploadedCount = useMemo(() => Object.keys(files).length, [files]);
  const allDocumentsSelected = requiredDocuments.every((document) => Boolean(files[document.key]));

  const selectFile = (key: DocumentKey, file?: File) => {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Please choose a PDF, JPG or PNG file.');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError('Each file must be smaller than 10 MB.');
      return;
    }
    setError('');
    setFiles((current) => ({ ...current, [key]: file }));
  };

  const removeFile = (key: DocumentKey) => {
    setFiles((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
    const input = fileInputRefs.current[key];
    if (input) input.value = '';
  };

  const submitForReview = () => {
    if (!allDocumentsSelected || !acknowledged) return;
    // This prototype stores the review state locally. Files are not transmitted to a KYC provider.
    onComplete('pending');
    setStep('review');
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-16 pt-8 sm:px-6 lg:pt-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-300/15 bg-cyan-300/[0.06] px-3 py-1.5 text-xs font-semibold text-cyan-200">
            <ShieldCheck size={14} /> Account verification
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Let’s verify your account</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
            A few documents help us protect your account and meet financial compliance requirements.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-3">
          <p className="text-xs text-slate-500">Account holder</p>
          <p className="mt-1 max-w-[220px] truncate text-sm font-semibold text-slate-200">{user.name}</p>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-3 gap-2 sm:gap-3">
        {['Choose account', 'Add documents', 'Review status'].map((label, index) => {
          const activeIndex = step === 'choose' ? 0 : step === 'upload' ? 1 : 2;
          const complete = index < activeIndex;
          const active = index === activeIndex;
          return (
            <div key={label} className={`rounded-xl border px-3 py-3 sm:rounded-2xl sm:px-4 ${active ? 'border-cyan-300/35 bg-cyan-300/[0.07]' : 'border-white/[0.07] bg-white/[0.025]'}`}>
              <div className="mb-2 flex items-center gap-2">
                <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${complete ? 'bg-emerald-400 text-slate-950' : active ? 'bg-cyan-300 text-slate-950' : 'bg-white/10 text-slate-500'}`}>
                  {complete ? <Check size={13} /> : index + 1}
                </span>
                <span className={`hidden text-xs font-semibold sm:inline ${active ? 'text-cyan-100' : 'text-slate-500'}`}>{label}</span>
              </div>
              <p className={`text-[11px] font-semibold sm:hidden ${active ? 'text-cyan-100' : 'text-slate-500'}`}>{label}</p>
              <div className="h-1 overflow-hidden rounded-full bg-white/[0.07]"><div className={`h-full rounded-full transition-all ${complete || active ? 'w-full bg-cyan-300' : 'w-0'}`} /></div>
            </div>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {step === 'choose' && (
          <motion.div key="choose" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="grid gap-4 md:grid-cols-2">
            {([
              { type: 'individual' as const, title: 'Personal account', subtitle: 'For your everyday finances', detail: 'Verify your identity and home address.', Icon: UserRound, tag: 'PERSONAL' },
              { type: 'business' as const, title: 'Business account', subtitle: 'For companies and organisations', detail: 'Verify your registered business and its ownership.', Icon: Building2, tag: 'BUSINESS' },
            ]).map(({ type, title, subtitle, detail, Icon, tag }) => (
              <button key={type} type="button" onClick={() => { setTier(type); setFiles({}); setStep('upload'); }} className="group rounded-3xl border border-white/10 bg-slate-900/65 p-6 text-left transition hover:-translate-y-1 hover:border-cyan-300/35 hover:bg-slate-900 sm:p-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">
                <div className="mb-8 flex items-center justify-between">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.08] text-cyan-200"><Icon size={26} /></span>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-slate-500">{tag}</span>
                </div>
                <h2 className="text-xl font-bold text-white">{title}</h2>
                <p className="mt-1 text-sm font-medium text-cyan-100">{subtitle}</p>
                <p className="mt-3 text-sm leading-6 text-slate-400">{detail}</p>
                <div className="mt-8 flex items-center justify-between text-sm font-semibold text-cyan-200">
                  Continue <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            ))}
          </motion.div>
        )}

        {step === 'upload' && (
          <motion.div key="upload" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/20 sm:p-8">
            <button type="button" onClick={() => setStep('choose')} className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-white"><ArrowLeft size={16} /> Change account type</button>
            <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-white">Your documents</h2>
                <p className="mt-1 text-sm text-slate-400">Add clear, current documents. Each file can be up to 10 MB.</p>
              </div>
              <span className="rounded-full bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-slate-300">{uploadedCount} of 3 added</span>
            </div>

            <div className="space-y-3">
              {requiredDocuments.map((document) => {
                const file = files[document.key];
                return (
                  <div key={document.key} className={`rounded-2xl border p-4 transition ${file ? 'border-emerald-400/25 bg-emerald-400/[0.045]' : 'border-white/[0.08] bg-white/[0.025]'}`}>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${file ? 'bg-emerald-400/10 text-emerald-300' : 'bg-white/[0.06] text-slate-400'}`}>{file ? <FileCheck2 size={19} /> : <FileText size={19} />}</span>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-100">{document.title}</p>
                          <p className="mt-1 text-xs text-slate-500">{file ? file.name : document.description}</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {file && <button type="button" onClick={() => removeFile(document.key)} aria-label={`Remove ${document.title}`} className="rounded-xl p-2 text-slate-500 hover:bg-white/5 hover:text-white"><X size={16} /></button>}
                        <button type="button" onClick={() => fileInputRefs.current[document.key]?.click()} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 text-xs font-semibold text-slate-200 transition hover:border-cyan-300/30 hover:bg-cyan-300/[0.06]">
                          <UploadCloud size={15} /> {file ? 'Replace file' : 'Choose file'}
                        </button>
                        <input ref={(element) => { fileInputRefs.current[document.key] = element; }} type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" className="hidden" onChange={(event) => selectFile(document.key, event.target.files?.[0])} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {error && <p role="alert" className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-sm text-rose-200">{error}</p>}

            <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
              <input type="checkbox" checked={acknowledged} onChange={(event) => setAcknowledged(event.target.checked)} className="mt-1 h-4 w-4 accent-cyan-300" />
              <span className="text-xs leading-5 text-slate-400">I confirm that the information and documents I have selected are accurate and belong to me or my business.</span>
            </label>

            <div className="mt-5 rounded-2xl border border-amber-300/15 bg-amber-300/[0.05] p-4">
              <div className="flex items-start gap-3"><Info size={18} className="mt-0.5 shrink-0 text-amber-200" /><div><p className="text-sm font-semibold text-amber-100">Secure document upload is not connected yet</p><p className="mt-1 text-xs leading-5 text-amber-100/65">This preview keeps selected files in your browser only. It does not send documents to Current or a verification provider. Continuing records a local pending status only.</p></div></div>
            </div>

            <button type="button" onClick={submitForReview} disabled={!allDocumentsSelected || !acknowledged} className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-cyan-300 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-40">
              Continue to review <ArrowRight size={17} />
            </button>
          </motion.div>
        )}

        {step === 'review' && (
          <motion.div key="review" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-slate-900/70 p-7 text-center sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-300/20 bg-amber-300/[0.08] text-amber-200"><LockKeyhole size={29} /></div>
            <h2 className="mt-6 text-2xl font-bold text-white">Your account is marked as pending</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-400">This is a local preview status. No documents have been uploaded and no identity checks have taken place.</p>
            <div className="mt-7 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 text-left">
              <div className="flex items-center justify-between gap-3"><span className="text-sm font-medium text-slate-300">Verification status</span><span className="rounded-full bg-amber-300/10 px-3 py-1 text-xs font-bold text-amber-200">Pending setup</span></div>
              <p className="mt-2 text-xs leading-5 text-slate-500">Connect a compliant KYC/KYB provider and secure file storage before enabling real customer verification.</p>
            </div>
            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500"><CheckCircle2 size={15} className="text-emerald-300" /> Your local preview status has been updated.</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default KYCView;
