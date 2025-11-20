// src/models/api-types.ts

export type Role = 'ADMIN' | 'USER';

export interface AuthResponse {
  id: number;
  name: string;
  phone: string;
  role: Role;
}

export interface Doctor {
  id: number;
  name: string;
  specialization: string;
  workStartTime: string; // "HH:mm:ss" from backend
  workEndTime: string;   // "HH:mm:ss"
  active: boolean;
}

export type ResourceType = 'ROOM' | 'EQUIPMENT';

export interface Resource {
  id: number;
  name: string;
  type: ResourceType;
  active: boolean;
}

export interface Holiday {
  id: number;
  date: string;         // "yyyy-MM-dd"
  description: string;
}

export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED'| 'COMPLETED';

export interface Appointment {
  id: number;
  userId: number;
  doctorId: number;
  resourceId?: number | null;
  date: string;        // "yyyy-MM-dd"
  startTime: string;   // "HH:mm:ss"
  endTime: string;     // "HH:mm:ss"
  status: AppointmentStatus;
  reason?: string;
}
