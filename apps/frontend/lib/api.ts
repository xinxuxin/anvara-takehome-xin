// Simple API client for backend communication
// Uses cookie-based authentication with credentials: 'include'

import type { Campaign, AdSlot, Placement } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291';

// API error response type
interface ApiErrorResponse {
  error?: string;
  message?: string;
}

// Generic API request function with type-safe responses
export async function api<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${endpoint}`, {
    credentials: 'include', // Include cookies for authentication
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    // Try to extract error message from response
    const errorData: ApiErrorResponse = await res.json().catch(() => ({}));
    throw new Error(errorData.error || errorData.message || 'API request failed');
  }
  return res.json();
}

// Dashboard stats response type
interface DashboardStats {
  totalCampaigns: number;
  activeCampaigns: number;
  totalAdSlots: number;
  availableAdSlots: number;
  totalPlacements: number;
  totalSpent: number;
}

// Campaign input type for create/update operations
interface CampaignInput {
  name: string;
  description?: string;
  budget: number;
  startDate: string;
  endDate: string;
  status?: Campaign['status'];
}

// Ad slot input type for create/update operations
interface AdSlotInput {
  name: string;
  description?: string;
  type: AdSlot['type'];
  basePrice: number;
  isAvailable?: boolean;
}

// Placement input type for create operations
interface PlacementInput {
  campaignId: string;
  adSlotId: string;
}

// Campaigns API
export const getCampaigns = (sponsorId?: string): Promise<Campaign[]> =>
  api<Campaign[]>(sponsorId ? `/api/campaigns?sponsorId=${sponsorId}` : '/api/campaigns');

export const getCampaign = (id: string): Promise<Campaign> =>
  api<Campaign>(`/api/campaigns/${id}`);

export const createCampaign = (data: CampaignInput): Promise<Campaign> =>
  api<Campaign>('/api/campaigns', { method: 'POST', body: JSON.stringify(data) });

export const updateCampaign = (id: string, data: Partial<CampaignInput>): Promise<Campaign> =>
  api<Campaign>(`/api/campaigns/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteCampaign = (id: string): Promise<void> =>
  api<void>(`/api/campaigns/${id}`, { method: 'DELETE' });

// Ad Slots API
export const getAdSlots = (publisherId?: string): Promise<AdSlot[]> =>
  api<AdSlot[]>(publisherId ? `/api/ad-slots?publisherId=${publisherId}` : '/api/ad-slots');

export const getAdSlot = (id: string): Promise<AdSlot> =>
  api<AdSlot>(`/api/ad-slots/${id}`);

export const createAdSlot = (data: AdSlotInput): Promise<AdSlot> =>
  api<AdSlot>('/api/ad-slots', { method: 'POST', body: JSON.stringify(data) });

export const updateAdSlot = (id: string, data: Partial<AdSlotInput>): Promise<AdSlot> =>
  api<AdSlot>(`/api/ad-slots/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteAdSlot = (id: string): Promise<void> =>
  api<void>(`/api/ad-slots/${id}`, { method: 'DELETE' });

// Placements API
export const getPlacements = (): Promise<Placement[]> =>
  api<Placement[]>('/api/placements');

export const createPlacement = (data: PlacementInput): Promise<Placement> =>
  api<Placement>('/api/placements', { method: 'POST', body: JSON.stringify(data) });

// Dashboard API
export const getStats = (): Promise<DashboardStats> =>
  api<DashboardStats>('/api/dashboard/stats');
