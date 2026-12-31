
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, ArrowRight, ArrowLeft, ShieldCheck, Fingerprint, Cpu, Server, Activity, Building2, UserRound } from 'lucide-react';

interface AuthViewProps {
  onLogin: (email: string, accountType: 'personal' | 'business', businessName?: string) => void;
  onBack: () => void;
  isLoading: boolean;
}

const AuthView: React.FC<AuthViewProps> = ({ onLogin, onBack, isLoading }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [authStep, setAuthStep] = useState<'input' | 'signing'>('input');
  const [accountType, setAccountType] = useState<'personal' | 'business'>('personal');
  const [businessName, setBusinessName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password && (accountType === 'personal' || businessName.trim())) {
      setAuthStep('signing');
      // Demo-only delay; this flow does not authenticate against a backend.
      setTimeout(() => {
        onLogin(email, accountType, businessName.trim() || undefined);
      }, 650);
    }
  };

  return (
    <div className="min-h-screen pt-40 pb-20 px-6 flex items-center justify-center relative">
      <div className="absolute top-[20%] left-[10%] w-96 h-96 bg-[#00F0FF]/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[10%] w-96 h-96 bg-[#39FF14]/5 rounded-full blur-[100px] pointer-events-none" />

      <AnimatePresence mode="wait">
        {authStep === 'input' ? (
          <motion.div 
            key="auth-form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md bg-[#101620]/80 backdrop-blur-2xl border border-white/10 rounded-[40px] p-10 shadow-2xl relative"
          >
            <button 
              onClick={onBack}
              className="absolute top-8 left-8 p-2 rounded-full hover:bg-white/5 transition-colors text-gray-500"
            >
              <ArrowLeft size={20} />
            </button>

            <div className="text-center mb-10 space-y-3">
              <div className="w-16 h-16 bg-gradient-to-tr from-[#00F0FF] to-[#39FF14] rounded-2xl mx-auto flex items-center justify-center mb-6">
                <Fingerprint className="text-[#0A0E17]" size={32} />
              </div>
              <h2 className="text-3xl font-bold tracking-tight">
                {mode === 'login' ? 'Demo sign in' : 'Create demo profile'}
              </h2>
              <p className="text-gray-500 text-xs font-mono uppercase tracking-widest">LOCAL DEMO ACCESS</p>
            </div>

            <div className="mb-6 rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] px-4 py-3 text-xs leading-5 text-amber-100/90">
              This is a front-end prototype. Sign-in creates a local demo profile; the password is not verified by a server. Do not enter a real password or sensitive information.
            </div>
            <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-[#0B1421] p-1.5">
              <button type="button" onClick={() => setAccountType('personal')} className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition ${accountType === 'personal' ? 'bg-emerald-400 text-[#06111D]' : 'text-slate-400 hover:text-white'}`}>
                <UserRound size={16} /> Personal
              </button>
              <button type="button" onClick={() => setAccountType('business')} className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition ${accountType === 'business' ? 'bg-emerald-400 text-[#06111D]' : 'text-slate-400 hover:text-white'}`}>
                <Building2 size={16} /> Business
              </button>
            </div>
            {accountType === 'business' && (
              <div className="mb-5 space-y-2">
                <label className="text-xs font-semibold text-slate-300">Business or organisation name</label>
                <input value={businessName} onChange={event => setBusinessName(event.target.value)} required placeholder="e.g. Acme (Pty) Ltd" className="w-full rounded-xl border border-white/10 bg-[#0B1421] px-4 py-3 text-white placeholder:text-slate-600" />
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-gray-500 uppercase tracking-widest font-bold ml-1">Email address</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-[#00F0FF] transition-colors" size={18} />
                  <input 
                    type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#0A0E17] border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-[#00F0FF]/50 transition-all font-medium text-white placeholder-gray-700"
                    placeholder="id@current.finance"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-mono text-gray-500 uppercase tracking-widest font-bold ml-1">Demo password field</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-[#00F0FF] transition-colors" size={18} />
                  <input 
                    type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#0A0E17] border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-[#00F0FF]/50 transition-all font-medium text-white placeholder-gray-700"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button 
                type="submit" disabled={isLoading}
                className="w-full py-5 bg-[#00F0FF] text-[#0A0E17] font-bold rounded-2xl shadow-[0_0_30px_rgba(0,240,255,0.2)] hover:shadow-[0_0_50px_rgba(0,240,255,0.4)] transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
              >
                {mode === 'login' ? 'Continue to demo' : 'Create demo profile'}
                <ArrowRight className="group-hover:translate-x-1 transition-transform" size={20} />
              </button>
            </form>

            <div className="mt-8 text-center space-y-4">
              <p className="text-gray-500 text-xs">
                {mode === 'login' ? "New to the preview?" : "Known identity?"} 
                <button 
                  onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                  className="ml-2 text-[#00F0FF] font-bold hover:underline"
                >
                  {mode === 'login' ? 'Create a demo profile' : 'Back to sign in'}
                </button>
              </p>
              <div className="flex items-center justify-center gap-2 text-[10px] text-gray-600 font-mono uppercase tracking-widest">
                <ShieldCheck size={12} className="text-[#39FF14]" />
                Prototype only · No secure authentication
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="signing-animation"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-[#101620]/80 backdrop-blur-2xl border border-white/10 rounded-[40px] p-12 text-center space-y-8 overflow-hidden"
          >
            <div className="relative w-32 h-32 mx-auto">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-b-2 border-[#00F0FF] rounded-full"
              />
              <motion.div 
                animate={{ rotate: -360 }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                className="absolute inset-4 border-t-2 border-[#39FF14] rounded-full"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Cpu size={40} className="text-[#00F0FF] animate-pulse" />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-2xl font-bold">Preparing your demo workspace</h3>
              <p className="text-sm text-gray-500 font-mono uppercase tracking-widest">Creating a local preview session...</p>
            </div>

            <div className="space-y-3">
               {[
                 { label: 'Local browser session', active: true },
                 { label: 'Demo profile registry', active: true },
                 { label: 'Sample dashboard data', active: false },
               ].map((node, i) => (
                 <motion.div 
                   key={i}
                   initial={{ x: -20, opacity: 0 }}
                   animate={{ x: 0, opacity: 1 }}
                   transition={{ delay: i * 0.5 }}
                   className="flex items-center justify-between px-4 py-3 bg-white/5 rounded-xl border border-white/5"
                 >
                   <div className="flex items-center gap-2">
                     <Server size={14} className={node.active ? 'text-[#39FF14]' : 'text-gray-600'} />
                     <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-400">{node.label}</span>
                   </div>
                   <Activity size={12} className={node.active ? 'text-[#39FF14] animate-pulse' : 'text-gray-700'} />
                 </motion.div>
               ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AuthView;
