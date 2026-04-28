import React, { useRef } from 'react';
import { X, Upload, FileDown, AlertTriangle } from 'lucide-react';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (data: any[]) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({ isOpen, onClose, onImport }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const lines = content.split('\n');
      const data: any[] = [];

      // Skip header (first line)
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const columns = line.split(';');
        if (columns.length < 5) continue;

        // Map column index to expense fields
        data.push({
          date: columns[0] || new Date().toISOString().split('T')[0],
          driverId: columns[1] || '', // Needs to match ID or logic to find by name
          licensePlate: columns[2] || '',
          destination: columns[3] || '',
          freightValue: parseFloat(columns[4]) || 0,
          fueling: parseFloat(columns[5]) || 0,
          driverExpenses: parseFloat(columns[6]) || 0,
          toll: parseFloat(columns[7]) || 0,
          invoice: columns[8] || '',
          thirdPartyFreight: parseFloat(columns[9]) || 0,
          seguro: parseFloat(columns[10]) || 0,
          loadingUnloading: parseFloat(columns[11]) || 0,
          fines: parseFloat(columns[12]) || 0,
          others: parseFloat(columns[13]) || 0,
        });
      }

      if (data.length > 0) {
        onImport(data);
        onClose();
      }
    };
    reader.readAsText(file);
  };

  const downloadTemplate = () => {
    const header = "Data;ID_Motorista;Placa;Origem_Destino;Valor_Frete;Abastecimento;Desp_Motorista;Pedagio;NF;Frete_Terceiro;Seguro;Carga_Descarga;Multas;Outros\n";
    const example = "2025-04-28;d1;ABC-1234;SP - RJ;5000;1200;150;80;12345;0;15;0;0;0";
    const blob = new Blob([header + example], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'modelo_importacao_erp.csv';
    a.click();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in duration-200">
        <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
          <h3 className="font-bold text-gray-800 text-lg">Importar Planilha CSV</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-200 rounded-full transition"><X size={20} /></button>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-blue-50 p-4 rounded-lg flex gap-3 border border-blue-100">
             <AlertTriangle className="text-blue-600 flex-shrink-0" />
             <div className="text-sm text-blue-800">
                <p className="font-bold mb-1">Dica de Importação</p>
                <p>Certifique-se que o arquivo está no formato UTF-8 e utilize o ponto e vírgula (;) como separador.</p>
             </div>
          </div>

          <div className="space-y-4">
            <button 
              className="w-full flex items-center justify-between p-4 border-2 border-dashed border-gray-200 rounded-xl hover:border-blue-400 hover:bg-blue-50 transition-all group"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gray-100 rounded-full group-hover:bg-blue-100 transition">
                  <Upload className="text-gray-500 group-hover:text-blue-600" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-gray-800">Selecionar arquivo CSV</p>
                  <p className="text-xs text-gray-500 font-medium">Arraste ou clique para buscar</p>
                </div>
              </div>
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept=".csv" onChange={handleFileUpload} />

            <button 
              onClick={downloadTemplate}
              className="w-full flex items-center gap-3 p-4 bg-gray-50 text-gray-700 font-bold rounded-xl hover:bg-gray-100 transition border border-gray-200"
            >
              <FileDown size={20} className="text-gray-500" />
              <span>Baixar Modelo de Planilha</span>
            </button>
          </div>
        </div>

        <div className="p-4 bg-gray-50 flex justify-end">
          <button onClick={onClose} className="px-6 py-2 bg-white border border-gray-200 text-gray-700 font-bold rounded-lg hover:bg-gray-100">Fechar</button>
        </div>
      </div>
    </div>
  );
};
