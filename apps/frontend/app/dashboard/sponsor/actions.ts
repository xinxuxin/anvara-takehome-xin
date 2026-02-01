'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import type { Campaign } from '@/lib/types';

// Server-side API URL
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

// Form state returned by Server Actions
export interface ActionState {
  success?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get authentication headers with session cookie
 */
async function getAuthHeaders(): Promise<HeadersInit> {
  const cookieStore = await cookies();
  const allCookies = cookieStore.getAll();
  const cookieString = allCookies.map((c) => `${c.name}=${c.value}`).join('; ');

  return {
    'Content-Type': 'application/json',
    Cookie: cookieString,
  };
}

// ============================================================================
// SERVER ACTIONS - READ
// ============================================================================

/**
 * Fetch all campaigns for the authenticated sponsor
 */
export async function getSponsorCampaigns(): Promise<Campaign[]> {
  try {
    const res = await fetch(`${API_URL}/api/campaigns`, {
      headers: await getAuthHeaders(),
      cache: 'no-store',
    });

    if (!res.ok) {
      console.error('Failed to fetch campaigns:', res.status);
      return [];
    }

    return await res.json();
  } catch (error) {
    console.error('Error fetching campaigns:', error);
    return [];
  }
}

// ============================================================================
// SERVER ACTIONS - CREATE
// ============================================================================

/**
 * Create a new campaign
 */
export async function createCampaign(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    // Extract form data
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const budget = formData.get('budget') as string;
    const startDate = formData.get('startDate') as string;
    const endDate = formData.get('endDate') as string;

    // Validation
    const fieldErrors: Record<string, string> = {};

    if (!name || name.trim() === '') {
      fieldErrors.name = 'Name is required';
    }

    if (!budget || isNaN(Number(budget)) || Number(budget) <= 0) {
      fieldErrors.budget = 'Budget must be a positive number';
    }

    if (!startDate) {
      fieldErrors.startDate = 'Start date is required';
    }

    if (!endDate) {
      fieldErrors.endDate = 'End date is required';
    }

    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      fieldErrors.endDate = 'End date must be after start date';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return { fieldErrors };
    }

    // Make API request
    const res = await fetch(`${API_URL}/api/campaigns`, {
      method: 'POST',
      headers: await getAuthHeaders(),
      body: JSON.stringify({
        name: name.trim(),
        description: description?.trim() || undefined,
        budget: Number(budget),
        startDate,
        endDate,
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { error: data.error || 'Failed to create campaign' };
    }

    // Revalidate the dashboard page
    revalidatePath('/dashboard/sponsor');

    return { success: true };
  } catch (error) {
    console.error('Error creating campaign:', error);
    return { error: 'An unexpected error occurred' };
  }
}

// ============================================================================
// SERVER ACTIONS - UPDATE
// ============================================================================

/**
 * Update an existing campaign
 */
export async function updateCampaign(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const id = formData.get('id') as string;
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const budget = formData.get('budget') as string;
    const startDate = formData.get('startDate') as string;
    const endDate = formData.get('endDate') as string;
    const status = formData.get('status') as string;

    // Validation
    const fieldErrors: Record<string, string> = {};

    if (!id) {
      return { error: 'Campaign ID is required' };
    }

    if (!name || name.trim() === '') {
      fieldErrors.name = 'Name is required';
    }

    if (!budget || isNaN(Number(budget)) || Number(budget) <= 0) {
      fieldErrors.budget = 'Budget must be a positive number';
    }

    if (!startDate) {
      fieldErrors.startDate = 'Start date is required';
    }

    if (!endDate) {
      fieldErrors.endDate = 'End date is required';
    }

    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      fieldErrors.endDate = 'End date must be after start date';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return { fieldErrors };
    }

    // Make API request
    const res = await fetch(`${API_URL}/api/campaigns/${id}`, {
      method: 'PUT',
      headers: await getAuthHeaders(),
      body: JSON.stringify({
        name: name.trim(),
        description: description?.trim() || undefined,
        budget: Number(budget),
        startDate,
        endDate,
        status: status || undefined,
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { error: data.error || 'Failed to update campaign' };
    }

    // Revalidate the dashboard page
    revalidatePath('/dashboard/sponsor');

    return { success: true };
  } catch (error) {
    console.error('Error updating campaign:', error);
    return { error: 'An unexpected error occurred' };
  }
}

// ============================================================================
// SERVER ACTIONS - DELETE
// ============================================================================

/**
 * Delete a campaign
 */
export async function deleteCampaign(id: string): Promise<ActionState> {
  try {
    if (!id) {
      return { error: 'Campaign ID is required' };
    }

    const res = await fetch(`${API_URL}/api/campaigns/${id}`, {
      method: 'DELETE',
      headers: await getAuthHeaders(),
    });

    // 204 No Content means success
    if (res.status === 204 || res.ok) {
      revalidatePath('/dashboard/sponsor');
      return { success: true };
    }

    const data = await res.json().catch(() => ({}));
    return { error: data.error || 'Failed to delete campaign' };
  } catch (error) {
    console.error('Error deleting campaign:', error);
    return { error: 'An unexpected error occurred' };
  }
}
