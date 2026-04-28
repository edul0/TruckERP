import React, { useState, useEffect } from 'react';
import { Expense, Driver } from '../types';
import { X } from 'lucide-react';

interface ExpensesModalProps {
  isOpen: boolean;
  type: 'internal' | 'external';
  drivers: Driver[];
  expense: Expense | null;
  onClose: () => void;
  onSave: (data: Partial<Expense>) => void;
}

export const ExpensesModal: React.FC<ExpensesModalProps> = ({ isOpen, type, drivers, expense, onClose, onSave }) => {
  const [formData, setFormData] = useState<Partial<Expense>>({
    date: new Date().toISOString().split('T')[0],
    driverId: drivers[0]?.id || '',
    freightValue: 0,
    licensePlate: '',
    destination: '',
    clientName: '',
    thirdPartyFreight: 0,
    seguro: 0,
    invoice: '',
    fueling: 0,
    entryOdometer: 0,
    exitOdometer: 0,
    driverExpenses: 0,
    toll: 0,
    loadingUnloading: 0,
    fines: 0,
    others: 0,
    type: type
  });

  useEffect(() => {
    if (expense) {
      setFormData(expense);
    }
  }, [expense]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in duration-200">
        <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
          <h3 className="font-bold text-gray-800 text-lg">{expense ? 'Editar Registro' : 'Novo Registro de Frete'}</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-200 rounded-full transition"><X size={20} /></button>
        </div>
        
        <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Data</label>
              <input 
                type="date" 
                value={formData.date} 
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                className="w-full p-2 border rounded-md text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Motorista</label>
              <select 
                 value={formData.driverId} 
                 onChange={(e) => setFormData({...formData, driverId: e.target.value})}
                 className="w-full p-2 border rounded-md text-sm"
                 required
              >
                {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Placa</label>
              <input 
                type="text" 
                value={formData.licensePlate} 
                onChange={(e) => setFormData({...formData, licensePlate: e.target.value.toUpperCase()})}
                className="w-full p-2 border rounded-md text-sm"
                placeholder="ABC-1234"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Nota Fiscal</label>
              <input 
                type="text" 
                value={formData.invoice} 
                onChange={(e) => setFormData({...formData, invoice: e.target.value})}
                className="w-full p-2 border rounded-md text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Localização (Origem - Destino)</label>
            <input 
              type="text" 
              value={formData.destination} 
              onChange={(e) => setFormData({...formData, destination: e.target.value})}
              className="w-full p-2 border rounded-md text-sm"
              placeholder="Cidade - UF"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Cliente / Mercadoria</label>
            <input 
              type="text" 
              value={formData.clientName || ''} 
              onChange={(e) => setFormData({...formData, clientName: e.target.value})}
              className="w-full p-2 border rounded-md text-sm"
              placeholder="Opcional"
            />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
             <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Valor Frete</label>
              <input 
                type="number" 
                value={formData.freightValue} 
                onChange={(e) => setFormData({...formData, freightValue: parseFloat(e.target.value) || 0})}
                className="w-full p-2 border rounded-md text-sm font-bold text-emerald-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Abastecimento</label>
              <input 
                type="number" 
                value={formData.fueling} 
                onChange={(e) => setFormData({...formData, fueling: parseFloat(e.target.value) || 0})}
                className="w-full p-2 border rounded-md text-sm text-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Pedágio</label>
              <input 
                type="number" 
                value={formData.toll} 
                onChange={(e) => setFormData({...formData, toll: parseFloat(e.target.value) || 0})}
                className="w-full p-2 border rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Desp. Motorista</label>
              <input 
                type="number" 
                value={formData.driverExpenses} 
                onChange={(e) => setFormData({...formData, driverExpenses: parseFloat(e.target.value) || 0})}
                className="w-full p-2 border rounded-md text-sm text-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Frete Terceiro</label>
              <input 
                type="number" 
                value={formData.thirdPartyFreight} 
                onChange={(e) => setFormData({...formData, thirdPartyFreight: parseFloat(e.target.value) || 0})}
                className="w-full p-2 border rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Carga/Descarga</label>
              <input 
                type="number" 
                value={formData.loadingUnloading} 
                onChange={(e) => setFormData({...formData, loadingUnloading: parseFloat(e.target.value) || 0})}
                className="w-full p-2 border rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Multas</label>
              <input 
                type="number" 
                value={formData.fines} 
                onChange={(e) => setFormData({...formData, fines: parseFloat(e.target.value) || 0})}
                className="w-full p-2 border rounded-md text-sm text-red-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Outros</label>
              <input 
                type="number" 
                value={formData.others} 
                onChange={(e) => setFormData({...formData, others: parseFloat(e.target.value) || 0})}
                className="w-full p-2 border rounded-md text-sm"
              />
            </div>
          </div>

          <div className="pt-4 border-t flex justify-end gap-3">
             <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 font-bold hover:bg-gray-100 rounded-lg">Cancelar</button>
             <button type="submit" className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700">Salvar Dados</button>
          </div>
        </form>
      </div>
    </div>
  );
};
