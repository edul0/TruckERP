import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Expense, Driver, View, User, Role, Truck, MaintenanceRecord } from './types';
import Sidebar from './components/Sidebar';
import { ExecutiveDashboard } from './components/ExecutiveDashboard';
import { ExpensesList } from './components/ExpensesList';
import Login from './components/Login';
import UserManagement from './components/UserManagement';
import DriverManagement from './components/DriverManagement';
import AdvancedReports from './components/AdvancedReports';
import TrackingMap from './components/TrackingMap';
import { Maintenance } from './components/Maintenance';
import { DRE } from './components/DRE';
import { APIProvider } from '@vis.gl/react-google-maps';
import { 
  DUMMY_DRIVERS, 
  DUMMY_EXPENSES, 
  DUMMY_USERS, 
  DUMMY_TRACKING,
  DUMMY_TRUCKS,
  DUMMY_MAINTENANCE
} from './constants';
import { SaveIcon } from './components/icons/SaveIcon';
import { fetchUserData, saveUserData } from './services/firebaseService';

const ADMIN_VIEWS: View[] = ['user-management', 'fleet'];

import { ErrorBoundary } from './ErrorBoundary';

const API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || '';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('frotapro_logged_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loginError, setLoginError] = useState<string>('');
  const [view, setView] = useState<View>(() => {
    try {
      const saved = localStorage.getItem('frotapro_current_view');
      return (saved as View) || 'dashboard';
    } catch {
      return 'dashboard';
    }
  });
  
  // State is now initialized with dummy data to allow login before cloud data is fetched
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>(DUMMY_DRIVERS);
  const [users, setUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem('frotapro_users');
      return saved ? JSON.parse(saved) : DUMMY_USERS;
    } catch {
      return DUMMY_USERS;
    }
  });
  const [trucks, setTrucks] = useState<Truck[]>(DUMMY_TRUCKS);
  const [maintenance, setMaintenance] = useState<MaintenanceRecord[]>(DUMMY_MAINTENANCE);
  const [trackingData, setTrackingData] = useState(DUMMY_TRACKING);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync user state changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('frotapro_users', JSON.stringify(users));
    } catch (e) {
      console.error(e);
    }
  }, [users]);

  // Sync current user session
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('frotapro_logged_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('frotapro_logged_user');
      }
    } catch (e) {
      console.error(e);
    }
  }, [currentUser]);

  // Sync current active view
  useEffect(() => {
    try {
      localStorage.setItem('frotapro_current_view', view);
    } catch (e) {
      console.error(e);
    }
  }, [view]);

  const handleProfilePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
       const file = e.target.files[0];
       const reader = new FileReader();
       reader.onloadend = () => {
          const result = reader.result as string;
          setCurrentUser(prev => prev ? {...prev, profilePicture: result} : prev);
          setUsers(prevUsers => prevUsers.map(u => 
             currentUser && u.id === currentUser.id ? {...u, profilePicture: result} : u
          ));
       };
       reader.readAsDataURL(file);
    }
  };

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Simulation Engine: Updates driver positions slightly every 5 seconds to feel "real"
  useEffect(() => {
    const interval = setInterval(() => {
      setTrackingData(prev => prev.map(driver => {
        // Only move if they have speed > 0
        if (driver.currentLocation.speed === 0) return driver;

        const LatVariation = (Math.random() - 0.5) * 0.002;
        const LngVariation = (Math.random() - 0.5) * 0.002;
        
        const newLocation = {
          ...driver.currentLocation,
          lat: driver.currentLocation.lat + LatVariation,
          lng: driver.currentLocation.lng + LngVariation,
          timestamp: new Date().toISOString()
        };

        return {
          ...driver,
          lastUpdate: new Date().toISOString(),
          currentLocation: newLocation,
          routeHistory: [...driver.routeHistory, newLocation].slice(-50) // Keep last 50 points
        };
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  
  const [toastMessage, setToastMessage] = useState<string>('');
  const [toastTimeoutId, setToastTimeoutId] = useState<number | null>(null);
  
  // Fetch data from cloud after user logs in
  useEffect(() => {
    const loadData = async () => {
        if (currentUser) {
            setIsLoading(true);
            setLoadingMessage('Carregando dados da nuvem...');
            try {
                // In a real app, currentUser.id would come from the auth provider
                const userData = await fetchUserData(); 
                setExpenses(userData.expenses.length > 0 ? userData.expenses : DUMMY_EXPENSES);
                setDrivers(userData.drivers.length > 0 ? userData.drivers : DUMMY_DRIVERS);
                // The cloud might have an updated user list
                setUsers(userData.users.length > 0 ? userData.users : DUMMY_USERS);
            } catch (error) {
                console.error("Failed to fetch data:", error);
                showToast('Erro ao carregar os dados da nuvem.', 10000);
            } finally {
                setIsLoading(false);
                setLoadingMessage('');
            }
        }
    };
    loadData();
  }, [currentUser]);


  const showToast = useCallback((message: string, duration: number = 5000) => {
    if (toastTimeoutId) {
        window.clearTimeout(toastTimeoutId);
    }
    setToastMessage(message);
    const newTimeoutId = window.setTimeout(() => {
        setToastMessage('');
        setToastTimeoutId(null);
    }, duration);
    setToastTimeoutId(newTimeoutId);
  }, [toastTimeoutId]);

  const handleCloseToast = useCallback(() => {
    if (toastTimeoutId) {
        window.clearTimeout(toastTimeoutId);
    }
    setToastMessage('');
    setToastTimeoutId(null);
  }, [toastTimeoutId]);

  const handleSaveData = useCallback(async () => {
    if (!currentUser) {
        showToast('Erro: Nenhum usuário logado.', 10000);
        return;
    }
    setIsLoading(true);
    setLoadingMessage('Salvando alterações na nuvem...');
    try {
        await saveUserData({ expenses, drivers, users });
        showToast('Dados salvos na nuvem com sucesso!');
    } catch (error) {
        console.error("Failed to save data to cloud:", error);
        showToast('Erro ao salvar os dados na nuvem.', 10000);
    } finally {
        setIsLoading(false);
        setLoadingMessage('');
    }
  }, [currentUser, expenses, drivers, users, showToast]);

  const handleSetView = useCallback((newView: View) => {
    const isAdminView = ADMIN_VIEWS.includes(newView);
    if (isAdminView && currentUser?.role !== 'admin') {
      showToast('Acesso restrito a administradores.', 5000);
      return;
    }
    setView(newView);
  }, [currentUser, showToast]);

  const handleLogin = useCallback(async (username: string, password: string): Promise<void> => {
    setIsLoading(true);
    setLoadingMessage('Acessando base de dados...');
    setLoginError('');
    try {
        const data = await fetchUserData();
        
        const currentUserList = data.users && data.users.length > 0 ? data.users : users;

        const cleanUsername = username.trim().toLowerCase();
        const cleanPassword = password.trim();
        const authUser = currentUserList.find(u => 
          u.username.trim().toLowerCase() === cleanUsername && 
          u.password.trim() === cleanPassword
        );

        if (authUser) {
          setCurrentUser(authUser); 
          setExpenses(data.expenses || []);
          setDrivers(data.drivers || []);
          setUsers(currentUserList);

          let initialView: View = 'dashboard';
          if (authUser.role === 'mechanic') initialView = 'maintenance';
          if (authUser.role === 'user') initialView = 'motorista-interno';

          setView(initialView);
        } else {
            setLoginError('Usuário ou senha inválidos. Verifique espaços adicionais e letras maiúsculas.');
        }
    } catch (error) {
        setLoginError(error instanceof Error ? error.message : 'Ocorreu um erro no login.');
    } finally {
        setIsLoading(false);
        setLoadingMessage('');
    }
  }, [users]);
  
  const handleLogout = useCallback(() => {
      setCurrentUser(null);
      setExpenses([]);
      setDrivers([]);
  }, []);

  const addUser = useCallback((username: string, password: string, role: Role) => {
      const newUser: User = {
          id: `u${Date.now()}`,
          username,
          password,
          role
      };
      setUsers(prevUsers => [...prevUsers, newUser]);
  }, []);
  
  const updateUser = useCallback((updatedUser: User) => {
      setUsers(prevUsers => prevUsers.map(user => user.id === updatedUser.id ? updatedUser : user));
  }, []);

  const deleteUser = useCallback((userId: string) => {
      setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));
  }, []);

  const addDriver = useCallback((name: string) => {
    const newDriver: Driver = {
      id: `d${Date.now()}`,
      name,
    };
    setDrivers(prev => [newDriver, ...prev]);
  }, []);

  const deleteDriver = useCallback((driverId: string) => {
    setDrivers(prevDrivers => prevDrivers.filter(d => d.id !== driverId));
    setExpenses(prevExpenses => prevExpenses.filter(e => e.driverId !== driverId));
  }, []);

  const addExpense = useCallback((expense: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...expense,
      id: `exp-${Date.now()}-${Math.random()}`,
    };
    setExpenses(prevExpenses => [newExpense, ...prevExpenses]);
  }, []);
  
  const addExpensesBatch = useCallback((newExpenses: Omit<Expense, 'id'>[]) => {
    const expensesWithIds: Expense[] = newExpenses.map(exp => ({
      ...exp,
      id: `exp-${Date.now()}-${Math.random()}`,
    }));
    setExpenses(prev => [...expensesWithIds, ...prev]);
  }, []);

  const updateExpense = useCallback((updatedExpense: Expense) => {
    setExpenses(prevExpenses => 
      prevExpenses.map(expense => 
        expense.id === updatedExpense.id ? updatedExpense : expense
      )
    );
  }, []);

  const deleteExpense = useCallback((expenseId: string) => {
    setExpenses(prevExpenses => prevExpenses.filter(e => e.id !== expenseId));
  }, []);

  const handleCompleteCargo = useCallback((driverId: string, cargoId: string) => {
    setTrackingData(prev => prev.map(driver => {
      if (driver.driverId !== driverId) return driver;
      
      const finishedCargo = driver.pendingCargos.find(c => c.id === cargoId);
      const newPending = driver.pendingCargos.filter(c => c.id !== cargoId);
      
      return {
        ...driver,
        currentLocation: finishedCargo ? {
          ...driver.currentLocation,
          lat: finishedCargo.lat,
          lng: finishedCargo.lng,
          speed: 0
        } : driver.currentLocation,
        routeHistory: finishedCargo ? [
           ...driver.routeHistory, 
           {lat: finishedCargo.lat, lng: finishedCargo.lng, timestamp: new Date().toISOString(), speed: 0}
        ] : driver.routeHistory,
        pendingCargos: newPending
      };
    }));
  }, []);

  const handleLinkExpense = useCallback((driverId: string, expense: Expense) => {
    setTrackingData(prev => prev.map(driver => {
      if (driver.driverId !== driverId) return driver;
  
      // Helper to get random coord near SP
      const randomLat = -23.5505 + (Math.random() - 0.5) * 5;
      const randomLng = -46.6333 + (Math.random() - 0.5) * 5;
  
      const newCargo = {
        id: expense.id,
        description: `NF: ${expense.invoice}`,
        destination: expense.destination,
        lat: randomLat,
        lng: randomLng,
        priority: Math.random() > 0.6 ? 'high' : 'medium' as any,
        deadline: expense.date,
        value: expense.freightValue || expense.thirdPartyFreight || 0
      };
      
      return {
        ...driver,
        pendingCargos: [...driver.pendingCargos, newCargo]
      };
    }));
  }, []);
  
  const handleBulkUpdateExpenses = useCallback((updates: Expense[], additions: Omit<Expense, 'id'>[], deletions: string[]) => {
    setExpenses(prevExpenses => {
      let newExpenses = [...prevExpenses];
      if (deletions.length > 0) {
        const deletionSet = new Set(deletions);
        newExpenses = newExpenses.filter(exp => !deletionSet.has(exp.id));
      }
      if (updates.length > 0) {
        const updatesMap = new Map(updates.map(u => [u.id, u]));
        newExpenses = newExpenses.map(exp => updatesMap.get(exp.id) || exp);
      }
      if (additions.length > 0) {
          const newAdditions: Expense[] = additions.map(exp => ({
              ...exp,
              id: `exp-${Date.now()}-${Math.random()}`,
          }));
          newExpenses = [...newAdditions, ...newExpenses];
      }
      return newExpenses;
    });
  }, []);
  
  const getHeaderTitle = () => {
      switch(view) {
          case 'dashboard': return 'Painel Executivo Logístico';
          case 'motorista-interno': return 'Gestão Frota Interna';
          case 'motorista-externo': return 'Gestão Frota Terceira';
          case 'driver-management': return 'Gerenciar Colaboradores';
          case 'maintenance': return 'Controle de Manutenção';
          case 'fleet': return 'Gestão de Ativos (Frota)';
          case 'user-management': return 'Configurações de Acesso';
          case 'advanced-reports': return 'Business Intelligence';
          case 'tracking': return 'Monitoramento em Tempo Real';
          default: return 'Sistema ERP';
      }
  }

  const renderView = () => {
    if (isLoading && !toastMessage) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-center p-10 bg-white rounded-lg shadow-md">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <h2 className="text-xl font-semibold text-gray-700">{loadingMessage || 'Processando Dados...'}</h2>
                </div>
            </div>
        );
    }

    switch (view) {
      case 'dashboard':
        return <ExecutiveDashboard expenses={expenses} drivers={drivers} trucks={trucks} maintenance={maintenance} />;
      case 'dre':
        return <DRE expenses={expenses} />;
      case 'motorista-interno':
        return <ExpensesList type="internal" isAdmin={currentUser?.role === 'admin'} expenses={expenses.filter(e => e.type === 'internal')} drivers={drivers} onAddExpense={addExpense} onUpdateExpense={updateExpense} onDeleteExpense={deleteExpense} onImportExpenses={addExpensesBatch} showToast={showToast} onBulkUpdate={handleBulkUpdateExpenses} />;
      case 'motorista-externo':
        return <ExpensesList type="external" isAdmin={currentUser?.role === 'admin'} expenses={expenses.filter(e => e.type === 'external')} drivers={drivers} onAddExpense={addExpense} onUpdateExpense={updateExpense} onDeleteExpense={deleteExpense} onImportExpenses={addExpensesBatch} showToast={showToast} onBulkUpdate={handleBulkUpdateExpenses} />;
      case 'maintenance':
        return <Maintenance maintenance={maintenance} trucks={trucks} onAddMaintenance={(m) => setMaintenance(prev => [{id: `m${Date.now()}`, ...m} as MaintenanceRecord, ...prev])} onUpdateMaintenance={(m) => setMaintenance(prev => prev.map(record => record.id === m.id ? m : record))} onDeleteMaintenance={(id) => setMaintenance(prev => prev.filter(record => record.id !== id))} />;
      case 'driver-management':
        return <DriverManagement drivers={drivers} onAddDriver={addDriver} onDeleteDriver={deleteDriver} />;
      case 'advanced-reports':
        return <AdvancedReports expenses={expenses} drivers={drivers} />;
      case 'tracking':
        return <TrackingMap 
           trackingData={trackingData} 
           onCompleteCargo={handleCompleteCargo} 
           expenses={expenses}
           onLinkExpense={handleLinkExpense}
        />;
      case 'user-management':
        if (currentUser?.role === 'admin') return <UserManagement 
            users={users} 
            onAddUser={addUser} 
            onUpdateUser={updateUser}
            onDeleteUser={deleteUser}
            currentUser={currentUser}
        />;
        break;
      default:
        return <ExecutiveDashboard expenses={expenses} drivers={drivers} trucks={trucks} maintenance={maintenance} />;
    }
    return <div className="flex items-center justify-center h-full"><div className="text-center p-10 bg-white rounded-lg shadow-md"><h2 className="text-2xl font-bold text-red-600 mb-2">Acesso Negado</h2><p className="text-gray-600">Você não tem permissão para visualizar esta página.</p></div></div>;
  };

  if (!currentUser) {
      return <Login onLogin={handleLogin} error={loginError} />;
  }
  
  const viewsWithSaveButton: View[] = [
      'motorista-interno',
      'motorista-externo',
      'driver-management',
      'user-management',
      'tracking'
  ];

  return (
    <APIProvider apiKey={API_KEY} version="weekly">
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-sm transition-opacity duration-300"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - Desktop always visible, Mobile is a drawer */}
      <div className={`
        fixed inset-y-0 left-0 z-50 transform lg:relative lg:translate-x-0 transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0 w-72' : '-translate-x-full lg:w-64'}
      `}>
        <Sidebar 
          currentView={view} 
          setView={(v) => { handleSetView(v); setIsMobileMenuOpen(false); }} 
          currentUser={currentUser} 
          onLogout={handleLogout} 
        />
      </div>
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 md:py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 -ml-2 text-gray-500 hover:bg-gray-100 rounded-lg lg:hidden transition-colors"
              aria-label="Abrir menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <h1 className="text-lg md:text-xl font-bold text-gray-800 truncate leading-tight">
              {getHeaderTitle()}
            </h1>
          </div>
          
          <div className="flex items-center gap-2 md:gap-4">
            {viewsWithSaveButton.includes(view) && (
              <button
                onClick={handleSaveData}
                className="hidden sm:flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg shadow-sm hover:bg-blue-700 transition"
              >
                <SaveIcon className="h-4 w-4 mr-2" />
                Salvar
              </button>
            )}
            <div className="flex items-center gap-2 pl-2 border-l border-gray-100">
               <div className="hidden md:flex flex-col items-end">
                  <span className="text-sm font-bold text-gray-800 leading-none">{currentUser.username}</span>
                  <span className="text-xs text-gray-400 font-medium">{currentUser.role === 'admin' ? 'Administrador' : 'Operador'}</span>
               </div>
               <div 
                 className="relative h-8 w-8 md:h-10 md:w-10 bg-blue-100 border border-blue-200 rounded-full flex items-center justify-center text-blue-600 font-bold text-sm md:text-base cursor-pointer overflow-hidden group"
                 onClick={() => fileInputRef.current?.click()}
                 title="Alterar foto de perfil"
               >
                 {currentUser.profilePicture ? (
                   <img src={currentUser.profilePicture} alt={currentUser.username} className="w-full h-full object-cover" />
                 ) : (
                   currentUser.username.charAt(0)
                 )}
                 <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                 </div>
               </div>
               <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleProfilePhotoChange} 
                  accept="image/*" 
                  className="hidden" 
               />
            </div>
          </div>
        </header>
        
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 bg-gray-50 relative custom-scrollbar flex flex-col">
          <div className="max-w-[1600px] w-full mx-auto flex-1 flex flex-col">
            <ErrorBoundary>
              {renderView()}
            </ErrorBoundary>
          </div>
          
          {toastMessage && (
             <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
               <div className="bg-gray-900 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-300">
                 <div className="p-1 bg-green-500 rounded-full">
                    <svg className="h-4 w-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                 </div>
                 <p className="text-sm font-semibold">{toastMessage}</p>
                 <button onClick={handleCloseToast} className="ml-2 text-gray-400 hover:text-white transition-colors">
                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                 </button>
               </div>
             </div>
          )}
        </main>
      </div>
    </div>
    </APIProvider>
  );
};

export default App;