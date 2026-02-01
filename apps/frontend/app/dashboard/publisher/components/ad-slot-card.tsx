'use client';

import { useState, useTransition } from 'react';
import type { AdSlot } from '@/lib/types';
import { deleteAdSlot } from '../actions';
import { AdSlotForm } from './ad-slot-form';

// Type colors for different ad slot types
const typeColors: Record<string, string> = {
  DISPLAY: 'bg-blue-100 text-blue-700',
  VIDEO: 'bg-red-100 text-red-700',
  NATIVE: 'bg-green-100 text-green-700',
  NEWSLETTER: 'bg-purple-100 text-purple-700',
  PODCAST: 'bg-orange-100 text-orange-700',
};

interface AdSlotCardProps {
  adSlot: AdSlot;
}

/**
 * Card component for displaying a single ad slot
 * Includes edit and delete functionality
 */
export function AdSlotCard({ adSlot }: AdSlotCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Handle delete action
  const handleDelete = () => {
    if (!confirm('Are you sure you want to delete this ad slot?')) {
      return;
    }

    setIsDeleting(true);
    setError(null);

    startTransition(async () => {
      const result = await deleteAdSlot(adSlot.id);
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
        <h3 className="mb-4 font-semibold">Edit Ad Slot</h3>
        <AdSlotForm
          adSlot={adSlot}
          onSuccess={() => setIsEditing(false)}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-[--color-border] p-4">
      {/* Header with name and type badge */}
      <div className="mb-2 flex items-start justify-between">
        <h3 className="font-semibold">{adSlot.name}</h3>
        <span className={`rounded px-2 py-0.5 text-xs ${typeColors[adSlot.type] || 'bg-gray-100'}`}>
          {adSlot.type}
        </span>
      </div>

      {/* Description */}
      {adSlot.description && (
        <p className="mb-3 text-sm text-[--color-muted] line-clamp-2">{adSlot.description}</p>
      )}

      {/* Price and availability */}
      <div className="mb-3 flex items-center justify-between">
        <span
          className={`text-sm ${adSlot.isAvailable ? 'text-green-600' : 'text-[--color-muted]'}`}
        >
          {adSlot.isAvailable ? 'Available' : 'Booked'}
        </span>
        <span className="font-semibold text-[--color-primary]">
          ${Number(adSlot.basePrice).toLocaleString()}/mo
        </span>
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
