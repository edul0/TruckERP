import React, { useState } from 'react';
import { MaintenanceRecord, Truck } from '../types';
import { Wrench, Calendar, DollarSign, PenTool, CheckCircle, Clock, Pencil, Trash2 } from 'lucide-react';

interface MaintenanceProps {
  maintenance: MaintenanceRecord[];
  trucks: Truck[];
  onAddMaintenance: (record: Partial<MaintenanceRecord>) => void;
  onUpdateMaintenance?: (record: MaintenanceRecord) => void;
  onDeleteMaintenance?: (id: string) => void;
}

export const Maintenance: React.FC<MaintenanceProps> = ({ maintenance, trucks, onAddMaintenance, onUpdateMaintenance, onDeleteMaintenance }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    truckId: trucks[0]?.id || '',
    date: new Date().toISOString().split('T')[0],
    type: 'preventive' as any,
    description: '',
    cost: '',
    odometer: '',
    status: 'pending' as any
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId && onUpdateMaintenance) {
      onUpdateMaintenance({
        id: editingId,
        ...formData,
        cost: parseFloat(formData.cost as string) || 0,
        odometer: parseInt(formData.odometer as string) || 0
      } as MaintenanceRecord);
    } else {
      onAddMaintenance({
        ...formData,
        cost: parseFloat(formData.cost as string) || 0,
        odometer: parseInt(formData.odometer as string) || 0
      });
    }
    setShowForm(false);
    setEditingId(null);
    setFormData({
      truckId: trucks[0]?.id || '',
      date: new Date().toISOString().split('T')[0],
      type: 'preventive',
      description: '',
      cost: '',
      odometer: '',
      status: 'pending'
    });
  };

  const handleEdit = (record: MaintenanceRecord) => {
    setFormData({
      truckId: record.truckId,
      date: new Date(record.date).toISOString().split('T')[0],
      type: record.type as any,
      description: record.description,
      cost: record.cost.toString(),
      odometer: record.odometer.toString(),
      status: record.status as any
    });
    setEditingId(record.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este registro de manutenção?')) {
      if (onDeleteMaintenance) {
        onDeleteMaintenance(id);
      }
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed': return <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase">Concluído</span>;
      case 'pending': return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold uppercase">Pendente</span>;
      default: return null;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'tire': return <PenTool className="w-5 h-5 text-gray-500" />;
      case 'oil': return <DollarSign className="w-5 h-5 text-blue-500" />;
      case 'preventive': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'corrective': return <Wrench className="w-5 h-5 text-red-500" />;
      default: return <Wrench className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Manutenção de Frota</h2>
        <button 
          onClick={() => {
            if (showForm) {
              setShowForm(false);
              setEditingId(null);
            } else {
              setShowForm(true);
            }
          }}
          className="px-4 py-2 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700 transition"
        >
          {showForm ? 'Cancelar' : 'Nova Ordem de Serviço'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {trucks.map(truck => {
          const totalCost = maintenance
            .filter(m => m.truckId === truck.id)
            .reduce((sum, m) => sum + m.cost, 0);
          return (
            <div key={truck.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase">{truck.plate}</p>
                  <p className="text-sm font-medium text-gray-800">{truck.model}</p>
                </div>
                <Wrench size={16} className="text-gray-300" />
              </div>
              <div className="mt-4">
                <p className="text-xs text-gray-500">Total Gasto em Manutenção</p>
                <p className="text-lg font-bold text-blue-600">{totalCost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
              </div>
            </div>
          );
        })}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md border border-blue-100 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-top duration-300">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Caminhão</label>
            <select 
              value={formData.truckId}
              onChange={e => setFormData({...formData, truckId: e.target.value})}
              className="w-full p-2 border rounded-md"
            >
              {trucks.map(t => <option key={t.id} value={t.id}>{t.plate} - {t.model}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
            <input 
              type="date"
              value={formData.date}
              onChange={e => setFormData({...formData, date: e.target.value})}
              className="w-full p-2 border rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
            <select 
              value={formData.type}
              onChange={e => setFormData({...formData, type: e.target.value as any})}
              className="w-full p-2 border rounded-md"
            >
              <option value="preventive">Preventiva</option>
              <option value="corrective">Corretiva</option>
              <option value="tire">Pneus</option>
              <option value="oil">Troca de Óleo</option>
            </select>
          </div>
          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
            <input 
              type="text"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full p-2 border rounded-md"
              placeholder="Ex: Troca de lonas de freio traseiras"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Custo (R$)</label>
            <input 
              type="number"
              value={formData.cost}
              onChange={e => setFormData({...formData, cost: e.target.value})}
              className="w-full p-2 border rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hodômetro (km)</label>
            <input 
              type="number"
              value={formData.odometer}
              onChange={e => setFormData({...formData, odometer: e.target.value})}
              className="w-full p-2 border rounded-md"
            />
          </div>
          <div className="lg:col-span-3 flex justify-end">
            <button type="submit" className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700">
              Salvar Ordem
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
        <table className="w-full text-left table-auto">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-4 text-sm font-semibold text-gray-600">Equipamento</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Data</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Tipo</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Descrição</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Km</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Custo</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Status</th>
              <th className="p-4 text-sm font-semibold text-gray-600 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {maintenance.map(m => {
              const truck = trucks.find(t => t.id === m.truckId);
              return (
                <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-medium text-gray-900">{truck?.plate || 'Desconhecido'}</td>
                  <td className="p-4 text-gray-600">{new Date(m.date).toLocaleDateString('pt-BR')}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      {getTypeIcon(m.type)}
                      <span className="capitalize">{m.type}</span>
                    </div>
                  </td>
                  <td className="p-4 text-gray-600">{m.description}</td>
                  <td className="p-4 text-gray-600">{m.odometer.toLocaleString()} km</td>
                  <td className="p-4 font-bold text-gray-800">{m.cost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                  <td className="p-4">{getStatusBadge(m.status)}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleEdit(m)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Pencil size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(m.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Excluir"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
