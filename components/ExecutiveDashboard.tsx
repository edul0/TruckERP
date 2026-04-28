import React from 'react';
import { Expense, Driver, Truck, MaintenanceRecord } from '../types';
import { 
  TrendingUp, 
  Truck as TruckIcon, 
  Users, 
  Wrench, 
  AlertCircle,
  BarChart3,
  DollarSign,
  Printer
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  Cell,
  PieChart,
  Pie
} from 'recharts';

interface DashboardProps {
  expenses: Expense[];
  drivers: Driver[];
  trucks: Truck[];
  maintenance: MaintenanceRecord[];
}

export const ExecutiveDashboard: React.FC<DashboardProps> = ({ expenses, drivers, trucks, maintenance }) => {
  // Calculations
  const totalRevenue = expenses.reduce((sum, exp) => sum + exp.freightValue, 0);
  const totalExpenses = expenses.reduce((sum, exp) => 
    sum + exp.fueling + exp.driverExpenses + exp.toll + exp.thirdPartyFreight + exp.seguro + 
    (exp.loadingUnloading || 0) + (exp.fines || 0) + (exp.others || 0), 0);
  const netProfit = totalRevenue - totalExpenses;
  const margin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  const activeTrucks = trucks.filter(t => t.status === 'active').length;
  const maintenanceTrucks = trucks.filter(t => t.status === 'maintenance').length;
  const pendingMaintenance = maintenance.filter(m => m.status === 'pending').length;

  // Chart Data: Revenue vs Expenses by Month (simplified)
  const chartData = [
    { name: 'Jan', receita: 45000, despesa: 32000 },
    { name: 'Fev', receita: 52000, despesa: 38000 },
    { name: 'Mar', receita: 48000, despesa: 35000 },
    { name: 'Abr', receita: totalRevenue / 10, despesa: totalExpenses / 10 }, // Scale for display
  ];

  const maintenanceData = [
    { name: 'Pneus', value: maintenance.filter(m => m.type === 'tire').length },
    { name: 'Óleo', value: maintenance.filter(m => m.type === 'oil').length },
    { name: 'Preventiva', value: maintenance.filter(m => m.type === 'preventive').length },
    { name: 'Corretiva', value: maintenance.filter(m => m.type === 'corrective').length },
  ];

  // Maintenance cost per truck
  const truckMaintenanceCosts = trucks.map(truck => {
    const cost = maintenance
      .filter(m => m.truckId === truck.id)
      .reduce((sum, m) => sum + m.cost, 0);
    return { ...truck, maintenanceCost: cost };
  }).sort((a, b) => b.maintenanceCost - a.maintenanceCost);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Resumo Operacional</h1>
        <div className="flex gap-2 w-full sm:w-auto">
            <button 
                onClick={() => window.print()}
                className="no-print flex-1 sm:flex-none flex items-center justify-center gap-2 bg-white text-gray-700 px-4 py-2 rounded-lg border border-gray-200 shadow-sm hover:bg-gray-50 hover:text-blue-600 transition font-medium text-sm"
            >
                <Printer className="w-4 h-4" />
                Imprimir Relatório
            </button>
            <div className="hidden sm:flex text-xs sm:text-sm text-gray-500 bg-white px-3 py-2 rounded-lg border border-gray-100 shadow-sm items-center">
              Sincronizado: {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="p-2 bg-blue-50 rounded-lg"><DollarSign className="text-blue-600 w-6 h-6" /></span>
            <span className="text-xs font-bold text-green-500">+12.5%</span>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Faturamento Bruto</p>
            <p className="text-2xl font-bold text-gray-800">{totalRevenue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="p-2 bg-emerald-50 rounded-lg"><TrendingUp className="text-emerald-600 w-6 h-6" /></span>
            <span className="text-xs font-bold text-emerald-500">{margin.toFixed(1)}% Margem</span>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Lucro Líquido</p>
            <p className="text-2xl font-bold text-emerald-600">{netProfit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="p-2 bg-orange-50 rounded-lg"><TruckIcon className="text-orange-600 w-6 h-6" /></span>
            <span className="text-xs font-bold text-gray-500">{activeTrucks}/{trucks.length} Ativos</span>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Frota Operacional</p>
            <p className="text-2xl font-bold text-gray-800">{activeTrucks} Caminhões</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="p-2 bg-red-50 rounded-lg"><Wrench className="text-red-600 w-6 h-6" /></span>
            {pendingMaintenance > 0 && <span className="flex h-3 w-3 relative"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span></span>}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Manutenções Pendentes</p>
            <p className="text-2xl font-bold text-gray-800">{pendingMaintenance} Ordens</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Main Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" /> Desempenho Financeiro
            </h3>
            <select className="text-sm border-none bg-gray-50 rounded px-2 py-1 outline-none">
              <option>Últimos 6 meses</option>
              <option>Ano atual</option>
            </select>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} tickFormatter={(value) => `R$${value/1000}k`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }), '']}
                />
                <Bar dataKey="receita" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={30} name="Receita" />
                <Bar dataKey="despesa" fill="#94a3b8" radius={[4, 4, 0, 0]} barSize={30} name="Despesa" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Maintenance cost per truck */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
            <Wrench className="w-5 h-5 text-orange-600" /> Gastos de Manutenção por Veículo
          </h3>
          <div className="space-y-4">
            {truckMaintenanceCosts.map((truck) => (
              <div key={truck.id} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-700">{truck.plate} ({truck.model})</span>
                  <span className="font-bold text-gray-900">{truck.maintenanceCost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div 
                    className="bg-orange-500 h-2 rounded-full transition-all duration-1000" 
                    style={{ width: `${Math.min(100, (truck.maintenanceCost / Math.max(...truckMaintenanceCosts.map(t => t.maintenanceCost), 1)) * 100)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Maintenance breakdown */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
            <TruckIcon className="w-5 h-5 text-emerald-600" /> Distribuição de Manutenção
          </h3>
          <div className="h-80 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={maintenanceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {maintenanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <legend />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-gray-800">{maintenance.length}</span>
              <span className="text-xs text-gray-500 uppercase">Total</span>
            </div>
          </div>
        </div>
      </div>

      {/* Critical Items */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" /> Itens Atenção Crítica
          </h3>
        </div>
        <div className="divide-y divide-gray-50">
          {maintenance.filter(m => m.status === 'pending').map(m => (
            <div key={m.id} className="p-4 hover:bg-gray-50 transition-colors flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-red-50 rounded-full">
                  <Wrench className="w-4 h-4 text-red-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">{m.description}</p>
                  <p className="text-xs text-gray-500">ID Caminhão: {m.truckId} • Previsto para: {new Date(m.date).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-800">{m.cost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xxs font-bold uppercase tracking-wider">Atrasado</span>
              </div>
            </div>
          ))}
          {maintenance.filter(m => m.status === 'pending').length === 0 && (
            <div className="p-10 text-center text-gray-400">Nenhum item crítico detectado.</div>
          )}
        </div>
      </div>
    </div>
  );
};
