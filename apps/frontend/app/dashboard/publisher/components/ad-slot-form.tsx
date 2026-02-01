'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { createAdSlot, updateAdSlot, type ActionState } from '../actions';
import type { AdSlot } from '@/lib/types';

// ============================================================================
// SUBMIT BUTTON COMPONENT
// ============================================================================

/**
 * Submit button with loading state using useFormStatus
 */
function SubmitButton({ isEdit }: { isEdit: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded bg-[--color-primary] px-4 py-2 text-white hover:opacity-90 disabled:opacity-50"
    >
      {pending ? 'Saving...' : isEdit ? 'Update Ad Slot' : 'Create Ad Slot'}
    </button>
  );
}

// ============================================================================
// AD SLOT FORM COMPONENT
// ============================================================================

interface AdSlotFormProps {
  adSlot?: AdSlot; // If provided, form is in edit mode
  onSuccess?: () => void;
  onCancel?: () => void;
}

/**
 * Form for creating or editing an ad slot
 * Uses Server Actions with useActionState for form state management
 */
export function AdSlotForm({ adSlot, onSuccess, onCancel }: AdSlotFormProps) {
  const isEdit = !!adSlot;
  const action = isEdit ? updateAdSlot : createAdSlot;

  const initialState: ActionState = {};
  const [state, formAction] = useActionState(action, initialState);

  // Call onSuccess callback when operation succeeds
  if (state.success && onSuccess) {
    // Use setTimeout to avoid calling during render
    setTimeout(onSuccess, 0);
  }

  return (
    <form action={formAction} className="space-y-4">
      {/* Hidden ID field for edit mode */}
      {isEdit && <input type="hidden" name="id" value={adSlot.id} />}

      {/* General error message */}
      {state.error && (
        <div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {state.error}
        </div>
      )}

      {/* Name field */}
      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium">
          Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          id="name"
          name="name"
          defaultValue={adSlot?.name || ''}
          placeholder="e.g., Homepage Banner"
          className="w-full rounded border border-[--color-border] px-3 py-2 focus:border-[--color-primary] focus:outline-none"
        />
        {state.fieldErrors?.name && (
          <p className="mt-1 text-sm text-red-500">{state.fieldErrors.name}</p>
        )}
      </div>

      {/* Description field */}
      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          defaultValue={adSlot?.description || ''}
          placeholder="Describe your ad slot..."
          rows={3}
          className="w-full rounded border border-[--color-border] px-3 py-2 focus:border-[--color-primary] focus:outline-none"
        />
      </div>

      {/* Type field */}
      <div>
        <label htmlFor="type" className="mb-1 block text-sm font-medium">
          Type <span className="text-red-500">*</span>
        </label>
        <select
          id="type"
          name="type"
          defaultValue={adSlot?.type || ''}
          className="w-full rounded border border-[--color-border] px-3 py-2 focus:border-[--color-primary] focus:outline-none"
        >
          <option value="">Select type...</option>
          <option value="DISPLAY">Display</option>
          <option value="VIDEO">Video</option>
          <option value="NATIVE">Native</option>
          <option value="NEWSLETTER">Newsletter</option>
          <option value="PODCAST">Podcast</option>
        </select>
        {state.fieldErrors?.type && (
          <p className="mt-1 text-sm text-red-500">{state.fieldErrors.type}</p>
        )}
      </div>

      {/* Base Price field */}
      <div>
        <label htmlFor="basePrice" className="mb-1 block text-sm font-medium">
          Base Price ($/month) <span className="text-red-500">*</span>
        </label>
        <input
          type="number"
          id="basePrice"
          name="basePrice"
          defaultValue={adSlot?.basePrice || ''}
          placeholder="e.g., 500"
          min="0"
          step="0.01"
          className="w-full rounded border border-[--color-border] px-3 py-2 focus:border-[--color-primary] focus:outline-none"
        />
        {state.fieldErrors?.basePrice && (
          <p className="mt-1 text-sm text-red-500">{state.fieldErrors.basePrice}</p>
        )}
      </div>

      {/* Position field */}
      <div>
        <label htmlFor="position" className="mb-1 block text-sm font-medium">
          Position
        </label>
        <input
          type="text"
          id="position"
          name="position"
          defaultValue=""
          placeholder="e.g., Above the fold, Sidebar"
          className="w-full rounded border border-[--color-border] px-3 py-2 focus:border-[--color-primary] focus:outline-none"
        />
      </div>

      {/* Availability toggle (only for edit mode) */}
      {isEdit && (
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="isAvailable"
            name="isAvailable"
            value="true"
            defaultChecked={adSlot.isAvailable}
            className="h-4 w-4 rounded border-gray-300"
          />
          <label htmlFor="isAvailable" className="text-sm">
            Available for booking
          </label>
        </div>
      )}

      {/* Form actions */}
      <div className="flex gap-3 pt-2">
        <SubmitButton isEdit={isEdit} />
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-[--color-border] px-4 py-2 hover:bg-gray-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
