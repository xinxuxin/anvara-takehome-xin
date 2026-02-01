'use client';

import { useState } from 'react';
import { AdSlotForm } from './ad-slot-form';

/**
 * Button to open the create ad slot form modal
 */
export function CreateAdSlotButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="rounded bg-[--color-primary] px-4 py-2 text-white hover:opacity-90"
      >
        + Create Ad Slot
      </button>

      {/* Modal overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h2 className="mb-4 text-xl font-bold">Create New Ad Slot</h2>
            <AdSlotForm
              onSuccess={() => setIsOpen(false)}
              onCancel={() => setIsOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}
