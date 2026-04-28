export interface Expense {
  id: string;
  date: string;
  driverId: string;
  freightValue: number;
  licensePlate: string;
  destination: string;
  clientName?: string;
  thirdPartyFreight: number;
  seguro: number;
  invoice: string;
  fueling: number;
  entryOdometer: number;
  exitOdometer: number;
  driverExpenses: number;
  toll: number;
  loadingUnloading?: number;
  fines?: number;
  others?: number;
  type: 'internal' | 'external';
}

export interface Driver {
  id: string;
  name: string;
}

export type Role = 'admin' | 'user';

export interface User {
  id: string;
  username: string;
  password: string; // In a real-world app, this should be a hash
  role: Role;
  profilePicture?: string;
}

export type View = 'dashboard' | 'motorista-interno' | 'motorista-externo' | 'user-management' | 'driver-management' | 'advanced-reports' | 'tracking' | 'maintenance' | 'fleet';

export interface MaintenanceRecord {
  id: string;
  truckId: string;
  date: string;
  type: 'preventive' | 'corrective' | 'tire' | 'oil';
  description: string;
  cost: number;
  odometer: number;
  status: 'pending' | 'completed';
}

export interface Truck {
  id: string;
  plate: string;
  model: string;
  year: number;
  status: 'active' | 'maintenance' | 'idle';
  lastOdometer: number;
}

export interface LocationRecord {
  lat: number;
  lng: number;
  timestamp: string;
  speed: number;
}

export interface Cargo {
  id: string;
  description: string;
  destination: string;
  lat: number;
  lng: number;
  priority: 'low' | 'medium' | 'high';
  deadline: string;
  value: number;
}

export interface DriverTracking {
  driverId: string;
  driverName: string;
  lastUpdate: string;
  currentLocation: LocationRecord;
  routeHistory: LocationRecord[];
  pendingCargos: Cargo[];
}
