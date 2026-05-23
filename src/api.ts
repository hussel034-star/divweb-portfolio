import { Booking, LogEntry, ChatMessage } from './types';

export async function fetchBookings(): Promise<Booking[]> {
  const res = await fetch('/api/bookings');
  if (!res.ok) throw new Error('Failed to fetch bookings.');
  return res.json();
}

export async function createBooking(payload: Partial<Booking>): Promise<{ success: boolean; booking: Booking }> {
  const res = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to submit project request.');
  }
  return res.json();
}

export async function updateBookingStatus(id: string, status: Booking['status']): Promise<{ success: boolean; booking: Booking }> {
  const res = await fetch(`/api/bookings/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error('Failed to update booking status.');
  return res.json();
}

export async function deleteBooking(id: string): Promise<{ success: boolean }> {
  const res = await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete project registration.');
  return res.json();
}

export async function fetchAnalytics(): Promise<{
  activeBookings: number;
  pendingCount: number;
  reviewingCount: number;
  inProgressCount: number;
  deployingCount: number;
  activeCount: number;
  totalRevenueBooked: number;
  activeProjectForecast: number;
}> {
  const res = await fetch('/api/analytics');
  if (!res.ok) throw new Error('Failed to load system analytics.');
  return res.json();
}

export async function fetchLogs(): Promise<LogEntry[]> {
  const res = await fetch('/api/logs');
  if (!res.ok) throw new Error('Failed to load staging logs.');
  return res.json();
}

export async function triggerCloudDeployment(commitMessage: string): Promise<{
  success: boolean;
  deploymentId: string;
  timestamp: string;
}> {
  const res = await fetch('/api/deploy', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ commitMessage }),
  });
  if (!res.ok) throw new Error('Failed to push and deploy update build.');
  return res.json();
}

export async function getConsultancyResponse(messages: ChatMessage[], selectedTier?: string): Promise<{ text: string }> {
  const res = await fetch('/api/consult', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, selectedTier }),
  });
  if (!res.ok) throw new Error('Cyber-consultant uplink offline.');
  return res.json();
}
