'use client';

import { useState, useTransition } from 'react';
import type { Campaign } from '@/lib/types';
import { deleteCampaign } from '../actions';
import { CampaignForm } from './campaign-form';

// Status badge color mapping
const statusColors: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-600',
  ACTIVE: 'bg-green-100 text-green-700',
  PAUSED: 'bg-yellow-100 text-yellow-700',
  COMPLETED: 'bg-blue-100 text-blue-700',
};

interface CampaignCardProps {
  campaign: Campaign;
}

/**
 * Card component for displaying a single campaign
 * Includes edit and delete functionality
 */
export function CampaignCard({ campaign }: CampaignCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Calculate budget usage percentage for progress bar
  const progress =
    campaign.budget > 0 ? (Number(campaign.spent) / Number(campaign.budget)) * 100 : 0;

  // Handle delete action
  const handleDelete = () => {
    if (!confirm('Are you sure you want to delete this campaign?')) {
      return;
    }

    setIsDeleting(true);
    setError(null);

    startTransition(async () => {
      const result = await deleteCampaign(campaign.id);
      if (result.error) {
        setError(result.error);
        setIsDeleting(false);
      }
      // On success, the component will be removed by revalidation
    });
  };

  // Show edit form
  if (isEditing) {
    return (
      <div className="rounded-lg border border-[--color-border] p-4">
        <h3 className="mb-4 font-semibold">Edit Campaign</h3>
        <CampaignForm
          campaign={campaign}
          onSuccess={() => setIsEditing(false)}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-[--color-border] p-4">
      {/* Header with name and status badge */}
      <div className="mb-2 flex items-start justify-between">
        <h3 className="font-semibold">{campaign.name}</h3>
        <span
          className={`rounded px-2 py-0.5 text-xs ${statusColors[campaign.status] || 'bg-gray-100'}`}
        >
          {campaign.status}
        </span>
      </div>

      {/* Optional description */}
      {campaign.description && (
        <p className="mb-3 text-sm text-[--color-muted] line-clamp-2">{campaign.description}</p>
      )}

      {/* Budget progress section */}
      <div className="mb-2">
        <div className="flex justify-between text-sm">
          <span className="text-[--color-muted]">Budget</span>
          <span>
            ${Number(campaign.spent).toLocaleString()} / ${Number(campaign.budget).toLocaleString()}
          </span>
        </div>
        {/* Progress bar */}
        <div className="mt-1 h-1.5 rounded-full bg-gray-200">
          <div
            className="h-1.5 rounded-full bg-[--color-primary]"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      </div>

      {/* Campaign date range */}
      <div className="mb-3 text-xs text-[--color-muted]">
        {new Date(campaign.startDate).toLocaleDateString()} -{' '}
        {new Date(campaign.endDate).toLocaleDateString()}
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-3 rounded border border-red-200 bg-red-50 p-2 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-2 border-t border-[--color-border] pt-3">
        <button
          onClick={() => setIsEditing(true)}
          className="flex-1 rounded border border-[--color-border] px-3 py-1.5 text-sm hover:bg-gray-50"
        >
          Edit
        </button>
        <button
          onClick={handleDelete}
          disabled={isPending || isDeleting}
          className="flex-1 rounded border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
        >
          {isPending || isDeleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </div>
  );
}
