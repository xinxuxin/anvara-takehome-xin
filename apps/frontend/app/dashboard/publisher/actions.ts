'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import type { AdSlot } from '@/lib/types';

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

// Ad slot form data
export interface AdSlotFormData {
  name: string;
  description?: string;
  type: 'DISPLAY' | 'VIDEO' | 'NATIVE' | 'NEWSLETTER' | 'PODCAST';
  basePrice: number;
  width?: number;
  height?: number;
  position?: string;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get authentication headers with session cookie
 * Server Actions can access cookies directly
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
 * Fetch all ad slots for the authenticated publisher
 */
export async function getPublisherAdSlots(): Promise<AdSlot[]> {
  try {
    const res = await fetch(`${API_URL}/api/ad-slots`, {
      headers: await getAuthHeaders(),
      cache: 'no-store',
    });

    if (!res.ok) {
      console.error('Failed to fetch ad slots:', res.status);
      return [];
    }

    return await res.json();
  } catch (error) {
    console.error('Error fetching ad slots:', error);
    return [];
  }
}

// ============================================================================
// SERVER ACTIONS - CREATE
// ============================================================================

/**
 * Create a new ad slot
 * Uses useFormState pattern with prevState and formData
 */
export async function createAdSlot(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    // Extract and validate form data
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const type = formData.get('type') as string;
    const basePrice = formData.get('basePrice') as string;
    const position = formData.get('position') as string;

    // Validation
    const fieldErrors: Record<string, string> = {};

    if (!name || name.trim() === '') {
      fieldErrors.name = 'Name is required';
    }

    if (!type) {
      fieldErrors.type = 'Type is required';
    }

    if (!basePrice || isNaN(Number(basePrice)) || Number(basePrice) <= 0) {
      fieldErrors.basePrice = 'Base price must be a positive number';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return { fieldErrors };
    }

    // Make API request
    const res = await fetch(`${API_URL}/api/ad-slots`, {
      method: 'POST',
      headers: await getAuthHeaders(),
      body: JSON.stringify({
        name: name.trim(),
        description: description?.trim() || undefined,
        type,
        basePrice: Number(basePrice),
        position: position?.trim() || undefined,
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { error: data.error || 'Failed to create ad slot' };
    }

    // Revalidate the dashboard page to show new data
    revalidatePath('/dashboard/publisher');

    return { success: true };
  } catch (error) {
    console.error('Error creating ad slot:', error);
    return { error: 'An unexpected error occurred' };
  }
}

// ============================================================================
// SERVER ACTIONS - UPDATE
// ============================================================================

/**
 * Update an existing ad slot
 */
export async function updateAdSlot(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const id = formData.get('id') as string;
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const type = formData.get('type') as string;
    const basePrice = formData.get('basePrice') as string;
    const position = formData.get('position') as string;
    const isAvailable = formData.get('isAvailable') === 'true';

    // Validation
    const fieldErrors: Record<string, string> = {};

    if (!id) {
      return { error: 'Ad slot ID is required' };
    }

    if (!name || name.trim() === '') {
      fieldErrors.name = 'Name is required';
    }

    if (!type) {
      fieldErrors.type = 'Type is required';
    }

    if (!basePrice || isNaN(Number(basePrice)) || Number(basePrice) <= 0) {
      fieldErrors.basePrice = 'Base price must be a positive number';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return { fieldErrors };
    }

    // Make API request
    const res = await fetch(`${API_URL}/api/ad-slots/${id}`, {
      method: 'PUT',
      headers: await getAuthHeaders(),
      body: JSON.stringify({
        name: name.trim(),
        description: description?.trim() || undefined,
        type,
        basePrice: Number(basePrice),
        position: position?.trim() || undefined,
        isAvailable,
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { error: data.error || 'Failed to update ad slot' };
    }

    // Revalidate the dashboard page
    revalidatePath('/dashboard/publisher');

    return { success: true };
  } catch (error) {
    console.error('Error updating ad slot:', error);
    return { error: 'An unexpected error occurred' };
  }
}

// ============================================================================
// SERVER ACTIONS - DELETE
// ============================================================================

/**
 * Delete an ad slot
 */
export async function deleteAdSlot(id: string): Promise<ActionState> {
  try {
    if (!id) {
      return { error: 'Ad slot ID is required' };
    }

    const res = await fetch(`${API_URL}/api/ad-slots/${id}`, {
      method: 'DELETE',
      headers: await getAuthHeaders(),
    });

    // 204 No Content means success
    if (res.status === 204 || res.ok) {
      revalidatePath('/dashboard/publisher');
      return { success: true };
    }

    const data = await res.json().catch(() => ({}));
    return { error: data.error || 'Failed to delete ad slot' };
  } catch (error) {
    console.error('Error deleting ad slot:', error);
    return { error: 'An unexpected error occurred' };
  }
}
