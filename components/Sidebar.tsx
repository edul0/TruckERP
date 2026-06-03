import React from 'react';
import { View, User, Role } from '../types';
import { 
  LayoutDashboard, 
  Truck, 
  Users, 
  MapPin, 
  BarChart3, 
  Settings, 
  LogOut, 
  Wrench,
  Boxes,
  Smartphone,
  DollarSign
} from 'lucide-react';

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
  currentUser: User;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, currentUser, onLogout }) => {
  const navItems: { view: View; label: string; icon: React.ReactNode; roles: Role[] }[] = [
    { view: 'dashboard', label: 'Painel Executivo', icon: <LayoutDashboard size={20} />, roles: ['admin', 'user', 'finance', 'viewer'] },
    { view: 'dre', label: 'Fluxo de Caixa (DRE)', icon: <DollarSign size={20} />, roles: ['admin', 'finance'] },
    { view: 'motorista-interno', label: 'Frota Interna', icon: <Truck size={20} />, roles: ['admin', 'user', 'finance', 'viewer'] },
    { view: 'motorista-externo', label: 'Frota Terceira', icon: <Truck size={20} />, roles: ['admin', 'user', 'finance', 'viewer'] },
    { view: 'tracking', label: 'Rastreamento GPS', icon: <MapPin size={20} />, roles: ['admin', 'finance', 'viewer'] },
    { view: 'maintenance', label: 'Manutenção', icon: <Wrench size={20} />, roles: ['admin', 'user', 'mechanic', 'finance'] },
    { view: 'driver-management', label: 'Motoristas', icon: <Users size={20} />, roles: ['admin', 'user', 'finance', 'viewer'] },
    { view: 'advanced-reports', label: 'Inteligência (B.I)', icon: <BarChart3 size={20} />, roles: ['admin', 'user', 'finance', 'viewer'] },
    { view: 'user-management', label: 'Configurações', icon: <Settings size={20} />, roles: ['admin'] },
  ];
  
  const accessibleNavItems = navItems.filter(item => item.roles.includes(currentUser.role));

  return (
    <aside className="h-full w-full bg-white text-gray-800 flex flex-col shadow-2xl lg:shadow-xl border-r border-gray-100">
      <div className="flex items-center justify-center p-6 border-b border-gray-100 bg-white sticky top-0 z-10 transition-shadow">
        <Truck className="h-9 w-9 text-blue-600" />
        <span className="ml-3 text-lg font-bold text-gray-800 tracking-tight">FrotaPro</span>
      </div>
      <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5 custom-scrollbar">
        {accessibleNavItems.map(item => (
          <button
            key={item.view}
            onClick={() => setView(item.view)}
            className={`w-full flex items-center px-4 py-3 text-left text-sm font-semibold rounded-xl transition-all duration-200 group ${
              currentView === item.view
                ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                : 'text-gray-500 hover:bg-blue-50 hover:text-blue-700'
            }`}
          >
            <span className={currentView === item.view ? 'text-white' : 'text-gray-400 group-hover:text-blue-600'}>
              {item.icon}
            </span>
            <span className="ml-4 truncate">{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-gray-100 bg-gray-50/50">
        <button
          onClick={onLogout}
          className="w-full flex items-center px-4 py-3 text-left text-sm font-bold rounded-xl transition-colors duration-200 text-red-500 hover:bg-red-50 hover:text-red-700"
        >
          <LogOut size={20} />
          <span className="ml-4">Sair do Sistema</span>
        </button>
        <p className="text-[10px] text-gray-400 text-center mt-4 font-medium uppercase tracking-widest">&copy; 2026 FrotaPro ERP</p>
      </div>
    </aside>
  );
};

export default Sidebar;