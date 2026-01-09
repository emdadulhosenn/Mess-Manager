
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { HashRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { ICONS, STORAGE_KEY, CLOUD_STORAGE_KEY, MONTHS, API_BASE } from './constants';
import { MessMonthData, Member, SharedCosts, CalculationSummary, DailyMeal } from './types';
import HomeView from './pages/HomeView';
import MembersView from './pages/MembersView';
import SharedCostsView from './pages/SharedCostsView';
import CloudSettingsView from './pages/CloudSettingsView';
import MealChartView from './pages/MealChartView';

const defaultSharedCosts: SharedCosts = {
  rent: 0,
  wifi: 0,
  electricity: 0,
  gas: 0
};

const INITIAL_STATE: MessMonthData[] = [
  {
    month: `${MONTHS[new Date().getMonth()]}-${new Date().getFullYear().toString().slice(-2)}`,
    members: [
      { id: '1', name: 'Member 1', totalMeal: 0, bazarCost: 0, dailyMeals: {} }
    ],
    sharedCosts: { ...defaultSharedCosts }
  }
];

const App: React.FC = () => {
  return (
    <HashRouter>
      <MainLayout />
    </HashRouter>
  );
};

const MainLayout: React.FC = () => {
  const [data, setData] = useState<MessMonthData[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : INITIAL_STATE;
  });

  const [messId, setMessId] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const urlId = params.get('messId');
    if (urlId) return urlId;
    return localStorage.getItem(CLOUD_STORAGE_KEY);
  });

  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'error' | 'connected'>('idle');
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const skipNextPush = useRef(false);

  const [currentMonthStr, setCurrentMonthStr] = useState<string>(() => {
    const now = new Date();
    return `${MONTHS[now.getMonth()]}-${now.getFullYear().toString().slice(-2)}`;
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Persist to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    if (messId) localStorage.setItem(CLOUD_STORAGE_KEY, messId);
    else localStorage.removeItem(CLOUD_STORAGE_KEY);
  }, [data, messId]);

  // Cloud Sync Logic
  const pushToCloud = useCallback(async (currentData: MessMonthData[]) => {
    if (!messId || skipNextPush.current) {
      skipNextPush.current = false;
      return;
    }
    setSyncStatus('syncing');
    try {
      // Netlify Friendly: Using JSONBin as a remote store
      const response = await fetch(`${API_BASE}/${messId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Master-Key': process.env.API_KEY || '',
        },
        body: JSON.stringify(currentData),
      });
      if (!response.ok) throw new Error('Sync failed');
      setLastSync(new Date());
      setSyncStatus('connected');
    } catch (e) {
      console.error("Push Error:", e);
      setSyncStatus('error');
    }
  }, [messId]);

  const pullFromCloud = useCallback(async () => {
    if (!messId) return;
    setSyncStatus('syncing');
    try {
      const response = await fetch(`${API_BASE}/${messId}/latest`, {
        headers: {
          'X-Master-Key': process.env.API_KEY || '',
        },
      });
      if (!response.ok) throw new Error('Fetch failed');
      const result = await response.json();
      const remoteData = result.record;
      
      // Basic check to see if remote is different before setting state
      if (JSON.stringify(remoteData) !== JSON.stringify(data)) {
        skipNextPush.current = true;
        setData(remoteData);
      }
      setLastSync(new Date());
      setSyncStatus('connected');
    } catch (e) {
      console.error("Pull Error:", e);
      setSyncStatus('error');
    }
  }, [messId, data]);

  // Setup Polling for Online Collaboration
  useEffect(() => {
    if (messId) {
      pullFromCloud();
      const interval = setInterval(pullFromCloud, 15000); // Pull every 15s
      return () => clearInterval(interval);
    }
  }, [messId, pullFromCloud]);

  // Debounced Auto-push
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (messId && syncStatus !== 'syncing') pushToCloud(data);
    }, 3000);
    return () => clearTimeout(timeout);
  }, [data, messId, pushToCloud, syncStatus]);

  const activeData = useMemo(() => {
    let monthData = data.find(d => d.month === currentMonthStr);
    if (!monthData) {
      const newData: MessMonthData = {
        month: currentMonthStr,
        members: data.length > 0 ? data[0].members.map(m => ({ ...m, totalMeal: 0, bazarCost: 0, dailyMeals: {} })) : [],
        sharedCosts: { ...defaultSharedCosts }
      };
      setData(prev => [...prev, newData]);
      return newData;
    }
    
    // Auto-calculate totalMeal from dailyMeals
    const updatedMembers = monthData.members.map(member => {
      if (member.dailyMeals) {
        const calculatedTotal = (Object.values(member.dailyMeals) as DailyMeal[]).reduce((sum, day) => sum + day.lunch + day.dinner, 0);
        if (calculatedTotal !== member.totalMeal) {
          return { ...member, totalMeal: calculatedTotal };
        }
      }
      return member;
    });

    const hasChanges = updatedMembers.some((m, idx) => m.totalMeal !== monthData!.members[idx].totalMeal);
    if (hasChanges) {
       const updatedMonthData = { ...monthData, members: updatedMembers };
       setData(prev => prev.map(d => d.month === currentMonthStr ? updatedMonthData : d));
       return updatedMonthData;
    }

    return monthData;
  }, [data, currentMonthStr]);

  const summary = useMemo<CalculationSummary>(() => {
    const totalMeals = activeData.members.reduce((sum, m) => sum + m.totalMeal, 0);
    const totalBazarCost = activeData.members.reduce((sum, m) => sum + m.bazarCost, 0);
    const totalSharedCosts = 
      activeData.sharedCosts.rent + 
      activeData.sharedCosts.wifi + 
      activeData.sharedCosts.electricity + 
      activeData.sharedCosts.gas;
    const totalExpense = totalBazarCost + totalSharedCosts;
    const mealRate = totalMeals > 0 ? (totalExpense - totalBazarCost) / totalMeals : 0;
    return { totalMeals, totalBazarCost, totalSharedCosts, totalExpense, mealRate };
  }, [activeData]);

  const updateActiveData = (updates: Partial<MessMonthData>) => {
    setData(prev => prev.map(d => 
      d.month === currentMonthStr ? { ...d, ...updates } : d
    ));
  };

  const navLinks = [
    { name: 'Home', path: '/', icon: ICONS.Home },
    { name: 'Meal Chart', path: '/chart', icon: ICONS.Calendar },
    { name: 'Members Sheet', path: '/members', icon: ICONS.Users },
    { name: 'Shared Costs', path: '/shared-costs', icon: ICONS.Costs },
    { name: 'Online Sync', path: '/cloud', icon: messId ? ICONS.Cloud : ICONS.CloudOff }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col max-w-md mx-auto relative overflow-hidden shadow-2xl border-x">
      <header className="bg-blue-600 text-white p-4 flex justify-between items-center sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold">Mess Manager</h1>
          {messId && (
            <div className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-blue-500/50 border border-blue-400/50 ${syncStatus === 'syncing' ? 'animate-pulse' : ''}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${syncStatus === 'error' ? 'bg-red-400' : 'bg-green-400'}`} />
              <span className="font-mono uppercase tracking-tighter">Online</span>
            </div>
          )}
        </div>
        <button 
          onClick={() => setIsDrawerOpen(true)}
          className="p-1 hover:bg-blue-700 rounded-full transition-colors"
        >
          {ICONS.Menu}
        </button>
      </header>

      <main className="flex-1 overflow-y-auto pb-20 p-4">
        <div className="flex items-center justify-between bg-white p-3 rounded-xl shadow-sm mb-6">
          <button 
            onClick={() => {
              const [m, y] = currentMonthStr.split('-');
              let mIdx = MONTHS.indexOf(m) - 1;
              let year = parseInt(y);
              if (mIdx < 0) { mIdx = 11; year -= 1; }
              setCurrentMonthStr(`${MONTHS[mIdx]}-${year}`);
            }}
            className="p-2 hover:bg-slate-100 rounded-lg"
          >
            {ICONS.Left}
          </button>
          <div className="flex flex-col items-center">
             <span className="font-bold text-slate-700">{currentMonthStr}</span>
             {lastSync && <span className="text-[9px] text-slate-400">Synced: {lastSync.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}
          </div>
          <button 
             onClick={() => {
              const [m, y] = currentMonthStr.split('-');
              let mIdx = MONTHS.indexOf(m) + 1;
              let year = parseInt(y);
              if (mIdx > 11) { mIdx = 0; year += 1; }
              setCurrentMonthStr(`${MONTHS[mIdx]}-${year}`);
            }}
            className="p-2 hover:bg-slate-100 rounded-lg"
          >
            {ICONS.Right}
          </button>
        </div>

        <Routes>
          <Route path="/" element={<HomeView summary={summary} />} />
          <Route path="/chart" element={<MealChartView activeData={activeData} updateData={updateActiveData} />} />
          <Route path="/members" element={<MembersView activeData={activeData} updateData={updateActiveData} summary={summary} />} />
          <Route path="/shared-costs" element={<SharedCostsView sharedCosts={activeData.sharedCosts} updateData={updateActiveData} />} />
          <Route path="/cloud" element={<CloudSettingsView messId={messId} setMessId={setMessId} data={data} />} />
        </Routes>
      </main>

      {isDrawerOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm transition-opacity" 
          onClick={() => setIsDrawerOpen(false)}
        />
      )}

      <div className={`fixed top-0 right-0 h-full w-64 bg-white z-50 transform transition-transform duration-300 ease-in-out shadow-2xl ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-6 border-b flex justify-between items-center bg-blue-600 text-white">
          <div>
            <span className="font-bold text-lg block">Mess Menu</span>
            <span className="text-xs opacity-80">{messId ? `Cloud: ${messId.slice(0,8)}...` : 'Local Mode'}</span>
          </div>
          <button onClick={() => setIsDrawerOpen(false)} className="hover:rotate-90 transition-transform">
            {ICONS.X}
          </button>
        </div>
        <nav className="p-4 flex flex-col gap-2">
          {navLinks.map(link => (
            <button
              key={link.path}
              onClick={() => {
                navigate(link.path);
                setIsDrawerOpen(false);
              }}
              className={`flex items-center gap-3 p-4 rounded-xl transition-all ${location.pathname === link.path ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-slate-100 text-slate-700'}`}
            >
              {link.icon}
              <span className="font-semibold">{link.name}</span>
            </button>
          ))}
        </nav>
        <div className="absolute bottom-8 left-0 right-0 px-6">
           <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <p className="text-[10px] text-slate-400 text-center font-medium uppercase tracking-widest">Netlify Ready v1.3</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default App;
