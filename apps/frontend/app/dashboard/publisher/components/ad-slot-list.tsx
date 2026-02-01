import type { AdSlot } from '@/lib/types';
import { AdSlotCard } from './ad-slot-card';
import { EmptyState } from '@/app/components/ui/empty-state';
import { CreateAdSlotButton } from './create-ad-slot-button';

interface AdSlotListProps {
  adSlots: AdSlot[];
}

/**
 * Server Component: Displays a grid of ad slot cards
 *
 * Receives pre-fetched ad slot data from the parent page.
 * Benefits of server-side rendering:
 * - Data included in initial HTML
 * - No client-side JavaScript for data fetching
 * - API URLs hidden from browser
 */
export function AdSlotList({ adSlots }: AdSlotListProps) {
  // Handle empty state with helpful messaging and action
  if (adSlots.length === 0) {
    return (
      <EmptyState
        icon="📺"
        title="No ad slots yet"
        description="Create your first ad slot to start connecting with sponsors and earning revenue."
        action={<CreateAdSlotButton />}
      />
    );
  }

  // Render ad slot grid
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {adSlots.map((slot) => (
        <AdSlotCard key={slot.id} adSlot={slot} />
      ))}
    </div>
  );
}
