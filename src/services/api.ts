// src/services/api.ts

import type {
  AuthResponse,
  Doctor,
  Resource,
  Holiday,
  Appointment,
} from '../models/api-types';

// Backend base: everything is under /spring/api
const API_BASE_URL = 'http://localhost:8080/spring/api';

// -------------------------------------------------
// helper
// -------------------------------------------------
async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let errorBody: any = null;
    try {
      errorBody = await res.json();
    } catch {
      // ignore parse error – we'll fallback to status text
    }

    const msg =
      (errorBody && (errorBody.message || errorBody.error)) ||
      `HTTP ${res.status} ${res.statusText}`;

    throw new Error(msg);
  }

  return res.json() as Promise<T>;
}

// -------------------------------------------------
// AUTH
// -------------------------------------------------

export async function signupUser(data: {
  name: string;
  phone: string;
  password: string;
}): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include', // keep session cookie
  });
  return handleResponse<AuthResponse>(res);
}

export async function loginUser(data: {
  phone: string;
  password: string;
}): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  });
  return handleResponse<AuthResponse>(res);
}

/**
 * Returns current user as AuthResponse, even if backend uses `userRole`.
 */
export async function fetchCurrentUser(): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/auth/me`, {
    method: 'GET',
    credentials: 'include',
  });

  const raw: any = await handleResponse<any>(res);

  // Normalise backend payload to AuthResponse shape
  const role = raw.role ?? raw.userRole;

  const user: AuthResponse = {
    id: raw.id,
    name: raw.name,
    phone: raw.phone,
    role,
  };

  return user;
}

export async function logoutUser(): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error('Logout failed');
  }
}

// -------------------------------------------------
// ADMIN: DOCTORS
// (all under /api/admin/...)
// -------------------------------------------------

export async function adminListDoctors(): Promise<Doctor[]> {
  const res = await fetch(`${API_BASE_URL}/admin/doctors`, {
    method: 'GET',
    credentials: 'include',
  });
  return handleResponse<Doctor[]>(res);
}

export async function adminCreateDoctor(data: {
  name: string;
  specialization: string;
  workStartTime: string; // "HH:mm"
  workEndTime: string;   // "HH:mm"
}): Promise<Doctor> {
  const res = await fetch(`${API_BASE_URL}/admin/doctors`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  });
  return handleResponse<Doctor>(res);
}

// -------------------------------------------------
// ADMIN: RESOURCES
// -------------------------------------------------

export async function adminListResources(): Promise<Resource[]> {
  const res = await fetch(`${API_BASE_URL}/admin/resources`, {
    method: 'GET',
    credentials: 'include',
  });
  return handleResponse<Resource[]>(res);
}

export async function adminCreateResource(data: {
  name: string;
  type: 'ROOM' | 'EQUIPMENT';
}): Promise<Resource> {
  const res = await fetch(`${API_BASE_URL}/admin/resources`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  });
  return handleResponse<Resource>(res);
}


// -------------------------------------------------
// ADMIN: HOLIDAYS
// -------------------------------------------------

export async function adminListHolidays(): Promise<Holiday[]> {
  const res = await fetch(`${API_BASE_URL}/admin/holidays`, {
    method: 'GET',
    credentials: 'include',
  });
  return handleResponse<Holiday[]>(res);
}

export async function adminCreateHoliday(data: {
  date: string;        // "yyyy-MM-dd"
  description: string;
}): Promise<Holiday> {
  const res = await fetch(`${API_BASE_URL}/admin/holidays`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  });
  return handleResponse<Holiday>(res);
}

export async function adminDeleteHoliday(id: number): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/admin/holidays/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!res.ok && res.status !== 204) {
    throw new Error('Failed to delete holiday');
  }
}

// -------------------------------------------------
// ADMIN: APPOINTMENTS
// -------------------------------------------------

export async function adminListAppointments(): Promise<Appointment[]> {
  const res = await fetch(`${API_BASE_URL}/admin/appointments`, {
    method: 'GET',
    credentials: 'include',
  });
  return handleResponse<Appointment[]>(res);
}

// status: must match your AppointmentStatus enum (e.g. PENDING / CONFIRMED / COMPLETED / CANCELLED)
export async function adminUpdateAppointmentStatus(
  id: number,
  status: string,
): Promise<void> {
  const res = await fetch(
    `${API_BASE_URL}/appointments/${id}/status?status=${encodeURIComponent(
      status,
    )}`,
    {
      method: 'PATCH',
      credentials: 'include',
    },
  );
  if (!res.ok && res.status !== 204) {
    throw new Error('Failed to update status');
  }
}

// -------------------------------------------------
// PUBLIC READ APIs (for users)
// (we reuse the same /admin read endpoints; backend GETs are now public)
// -------------------------------------------------

export async function listDoctors(): Promise<Doctor[]> {
  const res = await fetch(`${API_BASE_URL}/admin/doctors`, {
    method: 'GET',
    credentials: 'include',
  });
  return handleResponse<Doctor[]>(res);
}

export async function listResources(): Promise<Resource[]> {
  const res = await fetch(`${API_BASE_URL}/admin/resources`, {
    method: 'GET',
    credentials: 'include',
  });
  return handleResponse<Resource[]>(res);
}

export async function listHolidays(): Promise<Holiday[]> {
  const res = await fetch(`${API_BASE_URL}/admin/holidays`, {
    method: 'GET',
    credentials: 'include',
  });
  return handleResponse<Holiday[]>(res);
}

// -------------------------------------------------
// APPOINTMENTS (user booking)
// -------------------------------------------------

export async function createUserAppointment(data: {
  doctorId: number;
  resourceId?: number | null; // optional
  date: string;               // "yyyy-MM-dd"
  startTime: string;          // "HH:mm"
  endTime: string;            // "HH:mm"
  reason?: string;
}): Promise<Appointment> {
  const res = await fetch(`${API_BASE_URL}/appointments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  });
  return handleResponse<Appointment>(res);
}

export async function listMyAppointments(): Promise<Appointment[]> {
  const res = await fetch(`${API_BASE_URL}/appointments/my`, {
    method: 'GET',
    credentials: 'include',
  });
  return handleResponse<Appointment[]>(res);
}
