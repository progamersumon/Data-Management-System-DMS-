
import React, { useState, useEffect, useRef } from 'react';
import { AppTab, Transaction, SavingsGoal, SavingsRecord, BillRecord, BettingRecord, Reminder, User, PayrollProfile, SalaryHistoryItem, LeaveType, LeaveRecord } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import FinancialInfoView from './components/FinancialInfoView';
import PayrollInfoView from './components/PayrollInfoView';
import AttendanceView from './components/AttendanceView';
import LeaveInfoView from './components/LeaveInfoView';
import SavingsInfoView from './components/SavingsInfoView';
import BillInfoView from './components/BillInfoView';
import BettingInfoView from './components/BettingInfoView';
import SettingsView from './components/SettingsView';
import RemindersView from './components/RemindersView';
import AuthView from './components/AuthView';
import { Menu, X, Database } from 'lucide-react';
import { supabase } from './supabase';

const DEFAULT_PAYROLL_PROFILE: PayrollProfile = {
  name: 'New User',
  role: 'Member',
  department: 'General',
  employeeId: 'EMP-000',
  imageUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=default',
  grossSalary: 25000,
  baseDeduction: 0,
  basicSalary: 15000,
  houseRent: 7500,
  medical: 500,
  conveyance: 500,
  food: 1000,
  attendanceBonus: 500,
  tiffinBillDays: 0,
  tiffinRate: 50,
  yearlyBonus: 15000,
  eidBonus: 15000
};

const DEFAULT_SALARY_HISTORY: SalaryHistoryItem[] = [
  { id: '1', year: 2024, inc: 0.0, amt: 0, total: 25000 },
];

const DEFAULT_LEAVE_QUOTAS: LeaveType[] = [
  { id: 'casual', type: 'Casual Leave', total: 10, color: 'bg-amber-500' },
  { id: 'medical', type: 'Medical Leave', total: 14, color: 'bg-rose-500' },
  { id: 'annual', type: 'Annual Leave', total: 20, color: 'bg-blue-500' },
];

const MainAppContent: React.FC<{ 
  user: User; 
  onLogout: () => void; 
  language: 'English' | 'বাংলা'; 
  setLanguage: (lang: 'English' | 'বাংলা') => void;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
}> = ({ user, onLogout, language, setLanguage, setUser }) => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DASHBOARD);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const mainContentRef = useRef<HTMLElement>(null);
  
  const k = (key: string) => `app_${user.email}_${key}`;

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem(k('transactions'));
    return saved ? JSON.parse(saved) : [];
  });

  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(() => {
    const saved = localStorage.getItem(k('savings_goals'));
    return saved ? JSON.parse(saved) : [];
  });

  const [savingsRecords, setSavingsRecords] = useState<SavingsRecord[]>(() => {
    const saved = localStorage.getItem(k('savings_records'));
    return saved ? JSON.parse(saved) : [];
  });

  const [billRecords, setBillRecords] = useState<BillRecord[]>(() => {
    const saved = localStorage.getItem(k('bill_records'));
    return saved ? JSON.parse(saved) : [];
  });

  const [bettingRecords, setBettingRecords] = useState<BettingRecord[]>(() => {
    const saved = localStorage.getItem(k('betting_records'));
    return saved ? JSON.parse(saved) : [];
  });

  const [reminders, setReminders] = useState<Reminder[]>(() => {
    const saved = localStorage.getItem(k('reminders'));
    return saved ? JSON.parse(saved) : [];
  });

  const [attendanceList, setAttendanceList] = useState<any[]>(() => {
    const saved = localStorage.getItem(k('attendance'));
    return saved ? JSON.parse(saved) : [];
  });

  const [payrollProfile, setPayrollProfile] = useState<PayrollProfile>(() => {
    const saved = localStorage.getItem(k('payroll_profile'));
    return saved ? JSON.parse(saved) : { ...DEFAULT_PAYROLL_PROFILE, name: user.name, imageUrl: user.imageUrl };
  });

  const [salaryHistory, setSalaryHistory] = useState<SalaryHistoryItem[]>(() => {
    const saved = localStorage.getItem(k('salary_history'));
    return saved ? JSON.parse(saved) : DEFAULT_SALARY_HISTORY;
  });

  const [leaveQuotas, setLeaveQuotas] = useState<LeaveType[]>(() => {
    const saved = localStorage.getItem(k('leave_quotas'));
    return saved ? JSON.parse(saved) : DEFAULT_LEAVE_QUOTAS;
  });

  const [leaveHistory, setLeaveHistory] = useState<LeaveRecord[]>(() => {
    const saved = localStorage.getItem(k('leave_history'));
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => { localStorage.setItem(k('transactions'), JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem(k('savings_goals'), JSON.stringify(savingsGoals)); }, [savingsGoals]);
  useEffect(() => { localStorage.setItem(k('savings_records'), JSON.stringify(savingsRecords)); }, [savingsRecords]);
  useEffect(() => { localStorage.setItem(k('bill_records'), JSON.stringify(billRecords)); }, [billRecords]);
  useEffect(() => { localStorage.setItem(k('betting_records'), JSON.stringify(bettingRecords)); }, [bettingRecords]);
  useEffect(() => { localStorage.setItem(k('attendance'), JSON.stringify(attendanceList)); }, [attendanceList]);
  useEffect(() => { localStorage.setItem(k('reminders'), JSON.stringify(reminders)); }, [reminders]);
  useEffect(() => { localStorage.setItem(k('payroll_profile'), JSON.stringify(payrollProfile)); }, [payrollProfile]);
  useEffect(() => { localStorage.setItem(k('salary_history'), JSON.stringify(salaryHistory)); }, [salaryHistory]);
  useEffect(() => { localStorage.setItem(k('leave_quotas'), JSON.stringify(leaveQuotas)); }, [leaveQuotas]);
  useEffect(() => { localStorage.setItem(k('leave_history'), JSON.stringify(leaveHistory)); }, [leaveHistory]);

  const handleAddTransaction = (newTx: Omit<Transaction, 'id'>): string => {
    const id = Math.random().toString(36).substr(2, 9);
    const tx: Transaction = { ...newTx, id };
    setTransactions(prev => [...prev, tx]);
    return id;
  };

  const handleEditTransaction = (updatedTx: Transaction) => {
    setTransactions(prev => prev.map(t => t.id === updatedTx.id ? updatedTx : t));
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const handleTabChange = (tab: AppTab) => {
    setActiveTab(tab);
    setIsSidebarOpen(false);
  };

  return (
    <div className="flex h-screen w-full bg-gray-50 dark:bg-slate-950 overflow-hidden transition-colors duration-300">
      <div className="hidden md:block">
        <Sidebar activeTab={activeTab} onSelectTab={handleTabChange} language={language} onLogout={onLogout} />
      </div>

      <div className={`fixed inset-0 z-50 transition-opacity duration-300 md:hidden ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute inset-0 bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)} />
        <div className={`absolute left-0 top-0 h-full w-72 bg-white dark:bg-slate-900 transition-transform duration-300 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex justify-between items-center p-4 border-b dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white"><Database size={18} /></div>
              <span className="font-bold text-sm text-indigo-600 dark:text-indigo-400 uppercase tracking-tight">Data Management Software</span>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-slate-800 rounded text-gray-400"><X size={20} /></button>
          </div>
          <Sidebar activeTab={activeTab} onSelectTab={handleTabChange} isMobile language={language} onLogout={onLogout} />
        </div>
      </div>

      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        <Header activeTab={activeTab} onOpenMenu={() => setIsSidebarOpen(true)} language={language} profile={user} />
        <main ref={mainContentRef} className="flex-1 overflow-y-auto w-full p-4 md:p-8 mt-0 custom-scrollbar">
          <div className="max-w-7xl mx-auto">
             {activeTab === AppTab.DASHBOARD && <DashboardView language={language} profile={user} transactions={transactions} savingsGoals={savingsGoals} attendanceList={attendanceList} reminders={reminders} />}
             {activeTab === AppTab.FINANCIAL && <FinancialInfoView transactions={transactions} onAdd={handleAddTransaction} onEdit={handleEditTransaction} onDelete={handleDeleteTransaction} />}
             {activeTab === AppTab.SALARY_INFO && <PayrollInfoView payrollProfile={payrollProfile} setPayrollProfile={setPayrollProfile} salaryHistory={salaryHistory} setSalaryHistory={setSalaryHistory} />}
             {activeTab === AppTab.ATTENDANCE && <AttendanceView activitiesList={attendanceList} setActivitiesList={setAttendanceList} />}
             {activeTab === AppTab.LEAVE_INFO && <LeaveInfoView leaveQuotas={leaveQuotas} setLeaveQuotas={setLeaveQuotas} leaveHistory={leaveHistory} setLeaveHistory={setLeaveHistory} />}
             {activeTab === AppTab.SAVINGS && <SavingsInfoView goals={savingsGoals} records={savingsRecords} setGoals={setSavingsGoals} setRecords={setSavingsRecords} onAddTransaction={handleAddTransaction} onEditTransaction={handleEditTransaction} onDeleteTransaction={handleDeleteTransaction} />}
             {activeTab === AppTab.BILL && <BillInfoView bills={billRecords} setBills={setBillRecords} onAddTransaction={handleAddTransaction} onEditTransaction={handleEditTransaction} onDeleteTransaction={handleDeleteTransaction} />}
             {activeTab === AppTab.BETTING && <BettingInfoView records={bettingRecords} setRecords={setBettingRecords} onAddTransaction={handleAddTransaction} onEditTransaction={handleEditTransaction} onDeleteTransaction={handleDeleteTransaction} />}
             {activeTab === AppTab.SETTINGS && <SettingsView language={language} setLanguage={setLanguage} profile={user} setProfile={setUser} onLogout={onLogout} />}
             {activeTab === AppTab.REMINDERS && <RemindersView language={language} reminders={reminders} setReminders={setReminders} />}
          </div>
        </main>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [language, setLanguage] = useState<'English' | 'বাংলা'>(() => {
    const saved = localStorage.getItem('app_language');
    return (saved === 'বাংলা' ? 'বাংলা' : 'English') as 'English' | 'বাংলা';
  });

  useEffect(() => {
    // Initial Session Check
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchProfile(session.user);
      }
    });

    // Listen for Auth Changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        fetchProfile(session.user);
      } else {
        setCurrentUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (sbUser: any) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', sbUser.id)
      .single();
    
    if (data) {
      setCurrentUser({
        name: data.name,
        email: sbUser.email!,
        role: data.role,
        imageUrl: data.image_url
      });
    } else {
      // Fallback to metadata if profile record doesn't exist yet
      setCurrentUser({
        name: sbUser.user_metadata.name || 'User',
        email: sbUser.email!,
        role: sbUser.user_metadata.role || 'Member',
        imageUrl: sbUser.user_metadata.image_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${sbUser.email}`
      });
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
  };

  if (!currentUser) {
    return <AuthView language={language} onAuthSuccess={(user) => setCurrentUser(user)} />;
  }

  return (
    <MainAppContent 
      key={currentUser.email} 
      user={currentUser} 
      setUser={setCurrentUser}
      onLogout={handleLogout} 
      language={language} 
      setLanguage={setLanguage} 
    />
  );
};

export default App;
