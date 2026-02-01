'use client';

import { useState } from 'react';
import { CampaignForm } from './campaign-form';

/**
 * Button to open the create campaign form modal
 */
export function CreateCampaignButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="rounded bg-[--color-primary] px-4 py-2 text-white hover:opacity-90"
      >
        + Create Campaign
      </button>

      {/* Modal overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
            <h2 className="mb-4 text-xl font-bold">Create New Campaign</h2>
            <CampaignForm
              onSuccess={() => setIsOpen(false)}
              onCancel={() => setIsOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}
