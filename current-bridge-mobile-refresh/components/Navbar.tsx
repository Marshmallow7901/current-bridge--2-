  userName?: string;
}

const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, isConnected, onDisconnect, onToggleLanding, onNavigate, isLandingMode, dbStatus = 'connected', isBusiness = false, userName }) => {
  const items = [
    { label: 'Dashboard', icon: LayoutDashboard },
    ...(isBusiness ? [{ label: 'Business', icon: Building2 }] : []),
    { label: 'Assets', icon: Wallet },
    { label: 'Cards', icon: CreditCard },
    { label: 'Payments', icon: Send },
    { label: 'Activity', icon: Activity },
    { label: 'Swap', icon: ArrowLeftRight },
  ];
  const select = (tab: string) => { setActiveTab(tab); onNavigate('dashboard'); };
  const Brand = <button onClick={() => isLandingMode ? window.scrollTo({ top: 0, behavior: 'smooth' }) : select('Dashboard')} className="flex items-center gap-3 text-left"><img src="/favicon.svg" alt="Current" className="h-10 w-10"/><span className="text-xl font-bold tracking-tight text-white">Current</span></button>;

  if (isLandingMode) return <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.07] bg-[#06111d]/90 px-4 py-3 backdrop-blur-xl"><div className="mx-auto flex max-w-7xl items-center justify-between">{Brand}<div className="flex items-center gap-2"><button onClick={() => onNavigate('security')} className="hidden rounded-xl px-4 py-2 text-sm text-slate-300 hover:bg-white/5 sm:block">Security</button><button onClick={onToggleLanding} className="rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-[#06111d]">{isConnected ? 'Open account' : 'Sign in'}</button></div></div></header>;

  return <>
    <aside className="cb-sidebar fixed inset-y-0 left-0 z-40 hidden w-[218px] flex-col border-r border-white/[0.07] bg-[#07121f] px-4 py-6 lg:flex">
      <div className="mb-10 px-2">{Brand}</div>
      <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-600">Workspace</p>
      <nav className="flex-1 space-y-1">{items.map(({label,icon:Icon}) => <button key={label} onClick={() => select(label)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${activeTab === label ? 'cb-nav-active text-white' : 'text-slate-400 hover:bg-white/[0.045] hover:text-white'}`}><Icon size={18}/>{label}</button>)}</nav>
      <button onClick={() => select('Settings')} className={`mb-2 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${activeTab === 'Settings' ? 'cb-nav-active text-white' : 'text-slate-400 hover:bg-white/[0.045] hover:text-white'}`}><Settings size={18}/>Settings</button>
      <div className="border-t border-white/[0.07] pt-4">
        <div className="mb-3 flex items-center gap-2 px-2"><span className={`h-2 w-2 rounded-full ${dbStatus === 'error' ? 'bg-rose-400' : dbStatus === 'syncing' ? 'bg-amber-300' : 'bg-emerald-400'}`}/><span className="text-[11px] text-slate-500">{dbStatus === 'error' ? 'Local save issue' : dbStatus === 'syncing' ? 'Saving preview' : 'Preview account'}</span></div>
        <div className="flex items-center gap-2 rounded-xl bg-white/[0.035] p-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-700 text-xs font-bold text-white">{(userName || 'CB').slice(0,2).toUpperCase()}</span><span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-200">{userName || 'Account'}</span><button title="Sign out" onClick={onDisconnect} className="text-slate-500 hover:text-rose-300"><LogOut size={16}/></button></div>
      </div>
    </aside>
    <header className="cb-mobile-top fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-white/[0.07] bg-[#06111d]/90 px-4 py-3 backdrop-blur-xl lg:hidden">{Brand}<div className="flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-emerald-400"/><button onClick={onDisconnect} title="Sign out" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.07] text-slate-200"><LogOut size={17}/></button></div></header>
    <nav className="cb-bottom-nav fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-white/[0.09] bg-[#06111d]/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur-xl lg:hidden">{(isBusiness ? [{label:'Dashboard',icon:Home},{label:'Business',icon:Building2},{label:'Payments',icon:Send},{label:'Activity',icon:Activity},{label:'More',icon:MoreHorizontal}] : [{label:'Dashboard',icon:Home},{label:'Assets',icon:Wallet},{label:'Cards',icon:CreditCard},{label:'Payments',icon:Send},{label:'More',icon:MoreHorizontal}]).map(({label,icon:Icon}) => <button key={label} onClick={() => label === 'More' ? onNavigate('Settings') : select(label)} className={`flex min-w-0 flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold ${activeTab === label || (label === 'More' && activeTab === 'Settings') ? 'text-emerald-300' : 'text-slate-500'}`}><Icon size={20}/>{label}</button>)}</nav>
  </>;
};

export default Navbar;
