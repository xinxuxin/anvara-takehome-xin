'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { createCampaign, updateCampaign, type ActionState } from '../actions';
import type { Campaign } from '@/lib/types';

// ============================================================================
// SUBMIT BUTTON COMPONENT
// ============================================================================

function SubmitButton({ isEdit }: { isEdit: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded bg-[--color-primary] px-4 py-2 text-white hover:opacity-90 disabled:opacity-50"
    >
      {pending ? 'Saving...' : isEdit ? 'Update Campaign' : 'Create Campaign'}
    </button>
  );
}

// ============================================================================
// CAMPAIGN FORM COMPONENT
// ============================================================================

interface CampaignFormProps {
  campaign?: Campaign;
  onSuccess?: () => void;
  onCancel?: () => void;
}

/**
 * Form for creating or editing a campaign
 */
export function CampaignForm({ campaign, onSuccess, onCancel }: CampaignFormProps) {
  const isEdit = !!campaign;
  const action = isEdit ? updateCampaign : createCampaign;

  const initialState: ActionState = {};
  const [state, formAction] = useActionState(action, initialState);

  // Call onSuccess when operation succeeds
  if (state.success && onSuccess) {
    setTimeout(onSuccess, 0);
  }

  // Format date for input field (YYYY-MM-DD)
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toISOString().split('T')[0];
  };

  return (
    <form action={formAction} className="space-y-4">
      {/* Hidden ID field for edit mode */}
      {isEdit && <input type="hidden" name="id" value={campaign.id} />}

      {/* General error message */}
      {state.error && (
        <div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {state.error}
        </div>
      )}

      {/* Name field */}
      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium">
          Campaign Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          id="name"
          name="name"
          defaultValue={campaign?.name || ''}
          placeholder="e.g., Summer Sale 2024"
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
          defaultValue={campaign?.description || ''}
          placeholder="Describe your campaign..."
          rows={3}
          className="w-full rounded border border-[--color-border] px-3 py-2 focus:border-[--color-primary] focus:outline-none"
        />
      </div>

      {/* Budget field */}
      <div>
        <label htmlFor="budget" className="mb-1 block text-sm font-medium">
          Budget ($) <span className="text-red-500">*</span>
        </label>
        <input
          type="number"
          id="budget"
          name="budget"
          defaultValue={campaign?.budget || ''}
          placeholder="e.g., 5000"
          min="0"
          step="0.01"
          className="w-full rounded border border-[--color-border] px-3 py-2 focus:border-[--color-primary] focus:outline-none"
        />
        {state.fieldErrors?.budget && (
          <p className="mt-1 text-sm text-red-500">{state.fieldErrors.budget}</p>
        )}
      </div>

      {/* Date fields */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="startDate" className="mb-1 block text-sm font-medium">
            Start Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            id="startDate"
            name="startDate"
            defaultValue={formatDate(campaign?.startDate)}
            className="w-full rounded border border-[--color-border] px-3 py-2 focus:border-[--color-primary] focus:outline-none"
          />
          {state.fieldErrors?.startDate && (
            <p className="mt-1 text-sm text-red-500">{state.fieldErrors.startDate}</p>
          )}
        </div>
        <div>
          <label htmlFor="endDate" className="mb-1 block text-sm font-medium">
            End Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            id="endDate"
            name="endDate"
            defaultValue={formatDate(campaign?.endDate)}
            className="w-full rounded border border-[--color-border] px-3 py-2 focus:border-[--color-primary] focus:outline-none"
          />
          {state.fieldErrors?.endDate && (
            <p className="mt-1 text-sm text-red-500">{state.fieldErrors.endDate}</p>
          )}
        </div>
      </div>

      {/* Status field (only for edit mode) */}
      {isEdit && (
        <div>
          <label htmlFor="status" className="mb-1 block text-sm font-medium">
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={campaign.status}
            className="w-full rounded border border-[--color-border] px-3 py-2 focus:border-[--color-primary] focus:outline-none"
          >
            <option value="DRAFT">Draft</option>
            <option value="ACTIVE">Active</option>
            <option value="PAUSED">Paused</option>
            <option value="COMPLETED">Completed</option>
          </select>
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
