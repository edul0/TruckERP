import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, CircleMarker, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import { DriverTracking, Cargo, Expense } from '../types';
import { TruckIcon } from './icons/TruckIcon';
import { BotIcon } from './icons/BotIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { Navigation, X, Map as MapIcon, ChevronRight, CheckCircle, Plus } from 'lucide-react';

// Fix for default marker icons in Leaflet with Vite - using CDN to be safer
const DefaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

interface TrackingMapProps {
  trackingData: DriverTracking[];
  onCompleteCargo?: (driverId: string, cargoId: string) => void;
  expenses?: Expense[];
  onLinkExpense?: (driverId: string, expense: Expense) => void;
}

// Component to handle map centering
const ChangeView = ({ center, zoom }: { center: [number, number], zoom?: number }) => {
    const map = useMap();
    
    useEffect(() => {
      map.setView(center, zoom || map.getZoom());
    }, [center, map, zoom]);

    return null;
};

const TrackingMap: React.FC<TrackingMapProps> = ({ trackingData, onCompleteCargo, expenses = [], onLinkExpense }) => {
  const [selectedDriver, setSelectedDriver] = useState<DriverTracking | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([-23.5505, -46.6333]); // Default SP
  const [showSidebarOnMobile, setShowSidebarOnMobile] = useState(true);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);

  // Sync selected driver when tracking data updates
  useEffect(() => {
    if (selectedDriver) {
      const updatedDriver = trackingData.find(d => d.driverId === selectedDriver.driverId);
      if (updatedDriver) {
        setSelectedDriver(updatedDriver);
      }
    }
  }, [trackingData]);

  const handleSelectDriver = (driver: DriverTracking) => {
    setSelectedDriver(driver);
    setMapCenter([driver.currentLocation.lat, driver.currentLocation.lng]);
  };

  return (
    <div className="flex flex-col flex-1 bg-white rounded-lg shadow-sm overflow-hidden relative">
      <div className="p-3 md:p-4 border-bottom bg-gray-50 flex flex-col md:flex-row justify-between items-start md:items-center border-b gap-3">
        <div>
          <h2 className="text-lg md:text-xl font-bold flex items-center gap-2">
            <span className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                <TruckIcon className="w-5 h-5" />
            </span>
            Rastreamento de Frota
          </h2>
        </div>
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <span className="flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
                <SparklesIcon className="w-3 h-3" />
                Modo Simulação
            </span>
            <span className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                Sistemas Online
            </span>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden flex-col md:flex-row relative">
        {/* Mobile Sidebar Toggle Button */}
        {!showSidebarOnMobile && (
          <button 
            onClick={() => setShowSidebarOnMobile(true)}
            className="md:hidden absolute bottom-24 left-1/2 -translate-x-1/2 z-[1000] bg-white border border-blue-200 text-blue-600 px-6 py-3 rounded-full shadow-lg font-bold flex items-center gap-2"
          >
            <MapIcon className="w-5 h-5" />
            Ver Lista de Veículos
          </button>
        )}

        {/* Driver List Sidebar with Cargo Info */}
        <div className={`
          ${showSidebarOnMobile ? 'flex' : 'hidden'} 
          md:flex 
          md:w-80 lg:w-96
          border-r overflow-y-auto bg-gray-50 flex-col h-full w-full md:relative absolute z-[900] md:z-auto
        `}>
          <div className="p-4 border-b bg-white sticky top-0 z-10 flex justify-between items-center">
            <h3 className="font-semibold text-gray-700 uppercase text-xs tracking-wider">Frota Ativa</h3>
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-gray-200 px-2 py-0.5 rounded-full font-bold">{trackingData.length} Veículos</span>
              <button 
                onClick={() => setShowSidebarOnMobile(false)}
                className="md:hidden p-1 bg-gray-100 rounded text-gray-500"
              >
                <X size={18} />
              </button>
            </div>
          </div>
          
          <div className="divide-y divide-gray-200 flex-1 overflow-y-auto">
            {trackingData.map((driver) => (
              <button
                key={driver.driverId}
                onClick={() => handleSelectDriver(driver)}
                className={`w-full text-left p-4 hover:bg-blue-50 transition-colors flex flex-col gap-1 ${selectedDriver?.driverId === driver.driverId ? 'bg-blue-50 border-l-4 border-blue-500' : ''}`}
              >
                <div className="flex justify-between items-start">
                  <span className="font-medium text-gray-900">{driver.driverName}</span>
                  <span className="text-[10px] text-gray-400">{new Date(driver.lastUpdate).toLocaleTimeString()}</span>
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <div className="flex items-center gap-1 text-xs text-blue-600 font-semibold bg-blue-50 px-2 py-0.5 rounded">
                    <span>{driver.currentLocation.speed} km/h</span>
                  </div>
                  <div className="text-xs text-gray-500 truncate">
                    {driver.pendingCargos.length} Cargas Pendentes
                  </div>
                </div>
              </button>
            ))}
          </div>

          {selectedDriver && (
              <div className="mt-auto p-4 border-t bg-white shadow-[0_-10px_15px_-3px_rgba(0,0,0,0.05)]">
                  <h4 className="font-bold text-sm mb-3 flex items-center justify-between">
                      <span>📦 Cargas Pendentes</span>
                      <span className="text-xs font-normal text-gray-400">Total: R$ {selectedDriver.pendingCargos.reduce((acc, c) => acc + c.value, 0).toLocaleString()}</span>
                  </h4>
                  <div className="space-y-2 mb-4 max-h-32 md:max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                      {selectedDriver.pendingCargos.map((cargo, index) => (
                          <div key={cargo.id} className="p-2 border rounded-md text-xs bg-gray-50 flex flex-col gap-1">
                              <div className="flex justify-between">
                                  <span className="font-semibold text-gray-800">{cargo.description}</span>
                                  <span className={`px-1.5 rounded text-[10px] font-bold uppercase ${
                                      cargo.priority === 'high' ? 'bg-red-100 text-red-600' :
                                      cargo.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' : 'bg-gray-100 text-gray-600'
                                  }`}>
                                      {cargo.priority}
                                  </span>
                              </div>
                              <div className="text-gray-500 flex justify-between">
                                  <span className="truncate pr-2">📍 {cargo.destination}</span>
                                  <span className="text-blue-600 whitespace-nowrap">R$ {cargo.value.toLocaleString()}</span>
                              </div>
                              <div className="mt-2 pt-2 border-t flex gap-2">
                                  <button onClick={() => {
                                      const wazeUrl = `https://waze.com/ul?ll=${cargo.lat},${cargo.lng}&navigate=yes`;
                                      window.open(wazeUrl, '_blank');
                                  }} className="flex-1 bg-green-100 text-green-700 py-1.5 rounded flex items-center justify-center gap-1 font-bold transition hover:bg-green-200">
                                      <Navigation size={12} /> Waze
                                  </button>
                                  <button onClick={() => {
                                      if (onCompleteCargo) {
                                        onCompleteCargo(selectedDriver.driverId, cargo.id);
                                        setMapCenter([cargo.lat, cargo.lng]); // Focus map on the new location automatically
                                      }
                                  }} className="flex-1 bg-blue-100 text-blue-700 py-1.5 rounded flex items-center justify-center gap-1 font-bold transition hover:bg-blue-200">
                                      <CheckCircle size={12} /> Concluir
                                  </button>
                              </div>
                          </div>
                      ))}
                  </div>
                  {onLinkExpense && expenses.filter(e => e.driverId === selectedDriver.driverId && !selectedDriver.pendingCargos.some(c => c.id === e.id)).length > 0 && (
                      <button 
                         onClick={() => setIsLinkModalOpen(true)}
                         className="w-full py-2 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-sm font-bold flex items-center justify-center gap-1 hover:bg-blue-100 transition"
                      >
                         <Plus size={16} /> Vincular Carga
                      </button>
                  )}
              </div>
          )}
        </div>

        {/* Map Container */}
        <div className={`flex-1 relative ${showSidebarOnMobile ? 'hidden md:block' : 'block'}`}>
          <MapContainer 
            center={[-23.5505, -46.6333]} 
            zoom={8} 
            style={{ height: '100%', width: '100%' }}
            className="z-0"
            zoomControl={false}
          >
            <ZoomControl position="topleft" />
            <ChangeView center={mapCenter} zoom={8} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url={"https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"}
            />
            
            {trackingData.map((driver) => {
              const routePositions = driver.routeHistory.map(loc => [loc.lat, loc.lng] as [number, number]);
              const isSelected = selectedDriver?.driverId === driver.driverId;

              return (
                <React.Fragment key={driver.driverId}>
                  {/* Current Position Marker */}
                  <Marker position={[driver.currentLocation.lat, driver.currentLocation.lng]}>
                      <Popup>
                        <div className="p-1 min-w-[150px]">
                          <strong className="block text-lg border-b pb-1 mb-1">{driver.driverName}</strong>
                          <div className="grid grid-cols-2 gap-2 text-sm mt-2">
                              <div>
                                  <span className="text-gray-500 block text-xs uppercase font-bold tracking-wider">Velocidade</span>
                                  <span className="font-bold text-blue-600">{driver.currentLocation.speed} km/h</span>
                              </div>
                              <div>
                                  <span className="text-gray-500 block text-xs uppercase font-bold tracking-wider">Sinal</span>
                                  <span>{new Date(driver.lastUpdate).toLocaleTimeString()}</span>
                              </div>
                          </div>
                        </div>
                      </Popup>
                  </Marker>

                  {/* Polyline for route history */}
                  <Polyline 
                    positions={routePositions} 
                    color={isSelected ? "#3b82f6" : "#94a3b8"} 
                    weight={isSelected ? 6 : 3}
                    opacity={isSelected ? 1 : 0.4}
                    dashArray={isSelected ? "" : "5, 10"}
                  />

                  {/* Cargo locations (only if selected) */}
                  {isSelected && driver.pendingCargos.map((cargo, idx) => (
                      <CircleMarker
                        key={cargo.id}
                        center={[cargo.lat, cargo.lng]}
                        radius={10}
                        pathOptions={{ 
                            fillColor: cargo.priority === 'high' ? '#ef4444' : (cargo.priority === 'medium' ? '#f59e0b' : '#6b7280'),
                            color: 'white',
                            weight: 3,
                            fillOpacity: 1 
                        }}
                      >
                          <Popup>
                              <div className="p-1">
                                  <h5 className="font-bold border-b pb-1">📦 {cargo.description}</h5>
                                  <p className="text-xs mt-2">📍 {cargo.destination}</p>
                                  <p className="text-xs font-bold mt-1">Valor: R$ {cargo.value.toLocaleString()}</p>
                                  <div className={`mt-2 text-[10px] inline-block px-1.5 py-0.5 rounded font-bold uppercase ${
                                      cargo.priority === 'high' ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'
                                  }`}>
                                      Prioridade: {cargo.priority}
                                  </div>
                              </div>
                          </Popup>
                      </CircleMarker>
                  ))}
                </React.Fragment>
              );
            })}
          </MapContainer>
          
          {/* Legend overlay */}
          <div className="absolute bottom-6 right-6 z-[800] bg-white/90 backdrop-blur-sm p-3 rounded-lg shadow-lg border border-gray-100 text-xs hidden md:block">
            <div className="flex flex-col gap-2 font-medium">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full shadow-sm"></div>
                    <span className="text-gray-700">Caminhão</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full shadow-sm"></div>
                    <span className="text-gray-700">Alta Prioridade</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full shadow-sm"></div>
                    <span className="text-gray-700">Média Prioridade</span>
                </div>
            </div>
          </div>

          {/* Prompt to select a driver */}
          {!selectedDriver && !showSidebarOnMobile && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[800] bg-blue-600 text-white px-4 py-2 text-center rounded-full shadow-lg text-sm font-medium animate-bounce flex flex-col md:flex-row items-center gap-2">
                  <span className="hidden md:block"><BotIcon className="w-4 h-4" /></span> 
                  Selecione um motorista para ver rotas
              </div>
          )}
        </div>
      </div>

      {/* Link Cargo Modal */}
      {isLinkModalOpen && selectedDriver && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                <h3 className="font-bold text-gray-800">Vincular Carga - {selectedDriver.driverName}</h3>
                <button onClick={() => setIsLinkModalOpen(false)} className="text-gray-500 hover:text-gray-800">
                    <X size={20} />
                </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1">
                {expenses.filter(e => e.driverId === selectedDriver.driverId && !selectedDriver.pendingCargos.some(c => c.id === e.id)).length === 0 ? (
                    <div className="text-center text-gray-500 py-6 text-sm">
                        Nenhum frete pendente de vinculação para este motorista.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {expenses.filter(e => e.driverId === selectedDriver.driverId && !selectedDriver.pendingCargos.some(c => c.id === e.id)).map(expense => (
                            <div key={expense.id} className="border border-gray-200 rounded-lg p-3 hover:border-blue-300 transition flex justify-between items-center gap-4">
                                <div>
                                    <div className="font-bold text-sm">NF: {expense.invoice || 'S/N'}</div>
                                    <div className="text-xs text-gray-500 mt-1">📍 {expense.destination}</div>
                                    {expense.clientName && <div className="text-xs text-blue-600 font-medium mt-0.5">👤 {expense.clientName}</div>}
                                    <div className="text-xs text-blue-600 font-bold mt-1">R$ {(expense.freightValue || expense.thirdPartyFreight || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                                </div>
                                <button 
                                    onClick={() => {
                                        if (onLinkExpense) {
                                            onLinkExpense(selectedDriver.driverId, expense);
                                            setIsLinkModalOpen(false);
                                        }
                                    }}
                                    className="px-3 py-1.5 bg-blue-600 text-white text-xs font-bold rounded hover:bg-blue-700 transition"
                                >
                                    Vincular
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrackingMap;

