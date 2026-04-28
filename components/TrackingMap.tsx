import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import { DriverTracking, Cargo } from '../types';
import { TruckIcon } from './icons/TruckIcon';
import { BotIcon } from './icons/BotIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { optimizeLogistics } from '../services/geminiService';
import Markdown from 'react-markdown';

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
}

// Component to handle map centering
const ChangeView = ({ center }: { center: [number, number] }) => {
    const map = useMap();
    map.setView(center);
    return null;
};

const TrackingMap: React.FC<TrackingMapProps> = ({ trackingData }) => {
  const [selectedDriver, setSelectedDriver] = useState<DriverTracking | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([-23.5505, -46.6333]); // Default SP
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationResult, setOptimizationResult] = useState<string | null>(null);

  const handleSelectDriver = (driver: DriverTracking) => {
    setSelectedDriver(driver);
    setMapCenter([driver.currentLocation.lat, driver.currentLocation.lng]);
    setOptimizationResult(null);
  };

  const handleOptimize = async () => {
    if (!selectedDriver || selectedDriver.pendingCargos.length === 0) return;
    
    setIsOptimizing(true);
    try {
        const result = await optimizeLogistics(
            selectedDriver.driverName, 
            selectedDriver.currentLocation, 
            selectedDriver.pendingCargos
        );
        setOptimizationResult(result);
    } finally {
        setIsOptimizing(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 border-bottom bg-gray-50 flex justify-between items-center border-b">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <span className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                <TruckIcon className="w-5 h-5" />
            </span>
            Rastreamento e Inteligência Logística
          </h2>
          <p className="text-sm text-gray-500">Monitoramento GPS + Otimização de Cargas com IA</p>
        </div>
        <div className="flex gap-2">
            <span className="flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
                <SparklesIcon className="w-3 h-3" />
                Modo Simulação Ativo
            </span>
            <span className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                Sistemas Online
            </span>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Driver List Sidebar with Cargo Info */}
        <div className="w-96 border-r overflow-y-auto bg-gray-50 flex flex-col">
          <div className="p-4 border-b bg-white sticky top-0 z-10 flex justify-between items-center">
            <h3 className="font-semibold text-gray-700 uppercase text-xs tracking-wider">Frota Ativa</h3>
            <span className="text-[10px] bg-gray-200 px-2 py-0.5 rounded-full font-bold">{trackingData.length} Motoristas</span>
          </div>
          
          <div className="divide-y divide-gray-200">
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
              <div className="mt-auto p-4 border-t bg-white">
                  <h4 className="font-bold text-sm mb-3 flex items-center justify-between">
                      <span>📦 Cargas Pendentes</span>
                      <span className="text-xs font-normal text-gray-400">Total: R$ {selectedDriver.pendingCargos.reduce((acc, c) => acc + c.value, 0).toLocaleString()}</span>
                  </h4>
                  <div className="space-y-2 mb-4 max-h-40 overflow-y-auto pr-2">
                      {selectedDriver.pendingCargos.map(cargo => (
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
                                  <span>📍 {cargo.destination}</span>
                                  <span className="text-blue-600">R$ {cargo.value.toLocaleString()}</span>
                              </div>
                          </div>
                      ))}
                  </div>

                  <button
                    onClick={handleOptimize}
                    disabled={isOptimizing}
                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-lg font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isOptimizing ? (
                        <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            Analisando com IA...
                        </>
                    ) : (
                        <>
                            <SparklesIcon className="w-5 h-5" />
                            Otimizar Rota (IA Gemini)
                        </>
                    )}
                  </button>

                  {optimizationResult && (
                      <div className="mt-4 p-4 bg-indigo-50 border border-indigo-100 rounded-lg animate-fade-in text-sm">
                          <div className="flex items-center gap-2 mb-2 text-indigo-700 font-bold">
                              <BotIcon className="w-4 h-4" />
                              Sugestão Inteligente:
                          </div>
                          <div className="prose prose-sm text-indigo-900 border-l-2 border-indigo-300 pl-3 py-1">
                            <Markdown>{optimizationResult}</Markdown>
                          </div>
                      </div>
                  )}
              </div>
          )}
        </div>

        {/* Map Container */}
        <div className="flex-1 relative">
          <MapContainer 
            center={mapCenter} 
            zoom={8} 
            style={{ height: '100%', width: '100%' }}
            className="z-0"
          >
            <ChangeView center={mapCenter} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {trackingData.map((driver) => {
              const routePositions = driver.routeHistory.map(loc => [loc.lat, loc.lng] as [number, number]);
              const isSelected = selectedDriver?.driverId === driver.driverId;

              return (
                <React.Fragment key={driver.driverId}>
                  {/* Marker for truck position */}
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
                                <span className="text-gray-500 block text-xs uppercase font-bold tracking-wider">Último Sinal</span>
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
                  {isSelected && driver.pendingCargos.map(cargo => (
                      <CircleMarker
                        key={cargo.id}
                        center={[cargo.lat, cargo.lng]}
                        radius={10}
                        pathOptions={{ 
                            fillColor: cargo.priority === 'high' ? '#ef4444' : (cargo.priority === 'medium' ? '#f59e0b' : '#6b7280'),
                            color: 'white',
                            weight: 2,
                            fillOpacity: 0.9 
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
          <div className="absolute bottom-6 right-6 z-[1000] bg-white p-3 rounded-lg shadow-lg border text-xs">
            <div className="flex flex-col gap-2 font-medium">
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-sm"></div>
                    <span className="text-gray-700">Caminhão (Tempo Real)</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-sm"></div>
                    <span className="text-gray-700 font-bold">Carga (Prioridade Alta)</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-500 rounded-full border-2 border-white shadow-sm"></div>
                    <span className="text-gray-700">Carga (Prioridade Média)</span>
                </div>
                <div className="border-t pt-2 mt-1">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-1 bg-blue-500 rounded"></div>
                        <span className="text-gray-700">Rota Selecionada</span>
                    </div>
                </div>
            </div>
          </div>

          {!selectedDriver && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-blue-600 text-white px-4 py-2 rounded-full shadow-lg text-sm font-medium animate-bounce flex items-center gap-2">
                  <BotIcon className="w-4 h-4" /> Selecione um motorista para ver cargas e otimizar rotas
              </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrackingMap;
