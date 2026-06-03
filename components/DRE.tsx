import React, { useState } from 'react';
import { Expense } from '../types';
import { DollarSign, Printer, Download, TrendingUp, TrendingDown } from 'lucide-react';
import { jsPDF } from 'jspdf';

interface DREProps {
  expenses: Expense[];
}

export const DRE: React.FC<DREProps> = ({ expenses }) => {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('monthly');

  // Basic Filter based on active date
  const filteredExpenses = expenses.filter(exp => {
    const today = new Date();
    const expDate = new Date(exp.date);
    if (period === 'monthly') {
      return expDate.getMonth() === today.getMonth() && expDate.getFullYear() === today.getFullYear();
    }
    if (period === 'weekly') {
      const oneWeek = 7 * 24 * 60 * 60 * 1000;
      return (today.getTime() - expDate.getTime()) <= oneWeek;
    }
    if (period === 'daily') {
      return expDate.toDateString() === today.toDateString();
    }
    return true;
  });

  const generatePDF = () => {
     const doc = new jsPDF();
     doc.setFontSize(22);
     doc.text('Relatorio Financeiro (DRE)', 20, 20);
     doc.setFontSize(12);
     doc.text(`Periodo: ${period === 'monthly' ? 'Mensal' : period === 'weekly' ? 'Semanal' : 'Diario'}`, 20, 30);
     
     doc.text(`Faturamento Total: R$ ${totalRevenue.toFixed(2)}`, 20, 50);
     doc.text(`Impostos (15%): R$ ${taxes.toFixed(2)}`, 20, 60);
     doc.text(`Custos Operacionais: R$ ${totalOperationalCosts.toFixed(2)}`, 20, 70);
     doc.text(`Lucro Liquido: R$ ${netIncome.toFixed(2)}`, 20, 90);

     doc.save('relatorio-dre.pdf');
  };

  const generateCSV = () => {
      let csvContent = "data:text/csv;charset=utf-8,";
      csvContent += "Data,Placa,Faturamento,Combustível,Pedágio,Desp. Motorista\n";
      filteredExpenses.forEach(exp => {
          csvContent += `${exp.date},${exp.licensePlate},${exp.freightValue},${exp.fueling},${exp.toll},${exp.driverExpenses}\n`;
      });
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "despesas.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const totalRevenue = filteredExpenses.reduce((sum, exp) => sum + exp.freightValue, 0);
  const totalOperationalCosts = filteredExpenses.reduce((sum, exp) => sum + (exp.fueling + exp.toll + exp.driverExpenses + exp.loadingUnloading + exp.fines + exp.others + (exp.thirdPartyFreight || 0)), 0);
  
  // Tax calculation assumption
  const taxes = totalRevenue * 0.15;
  const netIncome = totalRevenue - totalOperationalCosts - taxes;

  const isProfit = netIncome >= 0;

  return (
    <div className="space-y-6 animate-in fade-in pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Fluxo de Caixa (DRE)</h1>
          <p className="text-gray-500">Acompanhamento financeiro de frotas e lucros.</p>
        </div>
        <div className="flex flex-wrap gap-2">
           <select 
             value={period}
             onChange={e => setPeriod(e.target.value as any)}
             className="border-gray-200 rounded-lg text-sm bg-white shadow-sm font-medium focus:ring-0 focus:border-gray-300"
           >
             <option value="daily">Diário</option>
             <option value="weekly">Semanal</option>
             <option value="monthly">Mensal</option>
           </select>
           <button onClick={generatePDF} className="flex items-center gap-2 bg-white text-gray-700 px-4 py-2 rounded-lg border border-gray-200 shadow-sm hover:bg-gray-50 transition text-sm font-medium">
             <Printer size={16} /> Print PDF
           </button>
           <button onClick={generateCSV} className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg shadow-sm hover:bg-green-700 transition text-sm font-medium">
             <Download size={16} /> Excel / CSV
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-between">
           <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Faturamento Bruto</p>
           <p className="text-3xl font-black text-gray-800">R$ {totalRevenue.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-between">
           <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Impostos (Estimado 15%)</p>
           <p className="text-3xl font-black text-red-500">- R$ {taxes.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-between">
           <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Despesas Operacionais</p>
           <p className="text-3xl font-black text-red-500">- R$ {totalOperationalCosts.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</p>
        </div>
        <div className={`p-6 rounded-xl border shadow-sm flex flex-col justify-between ${isProfit ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
           <p className={`text-sm font-bold uppercase tracking-wider mb-2 ${isProfit ? 'text-emerald-700' : 'text-red-700'}`}>Lucro Líquido</p>
           <div className="flex items-end justify-between">
              <p className={`text-3xl font-black ${isProfit ? 'text-emerald-600' : 'text-red-600'}`}>R$ {netIncome.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</p>
              {isProfit ? <TrendingUp className="text-emerald-500 w-8 h-8 opacity-50" /> : <TrendingDown className="text-red-500 w-8 h-8 opacity-50" />}
           </div>
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
         <h2 className="text-lg font-bold text-gray-800 mb-6">Detalhamento dos Custos</h2>
         <div className="space-y-4">
             <div className="flex justify-between items-center py-2 border-b">
                 <span className="text-gray-600">Combustível</span>
                 <span className="font-bold text-gray-800">R$ {filteredExpenses.reduce((sum, exp) => sum + exp.fueling, 0).toLocaleString('pt-BR', {minimumFractionDigits:2})}</span>
             </div>
             <div className="flex justify-between items-center py-2 border-b">
                 <span className="text-gray-600">Pedágio</span>
                 <span className="font-bold text-gray-800">R$ {filteredExpenses.reduce((sum, exp) => sum + exp.toll, 0).toLocaleString('pt-BR', {minimumFractionDigits:2})}</span>
             </div>
             <div className="flex justify-between items-center py-2 border-b">
                 <span className="text-gray-600">Despesas do Motorista</span>
                 <span className="font-bold text-gray-800">R$ {filteredExpenses.reduce((sum, exp) => sum + exp.driverExpenses, 0).toLocaleString('pt-BR', {minimumFractionDigits:2})}</span>
             </div>
             <div className="flex justify-between items-center py-2 border-b">
                 <span className="text-gray-600">Carga e Descarga / Ajudantes</span>
                 <span className="font-bold text-gray-800">R$ {filteredExpenses.reduce((sum, exp) => sum + exp.loadingUnloading, 0).toLocaleString('pt-BR', {minimumFractionDigits:2})}</span>
             </div>
             <div className="flex justify-between items-center py-2">
                 <span className="text-gray-600">Outros Custos / Multas / Terceiros</span>
                 <span className="font-bold text-gray-800">R$ {filteredExpenses.reduce((sum, exp) => sum + exp.fines + exp.others + (exp.thirdPartyFreight || 0), 0).toLocaleString('pt-BR', {minimumFractionDigits:2})}</span>
             </div>
         </div>
      </div>
    </div>
  );
};
