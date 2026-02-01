import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { auth } from '@/auth';
import { getUserRole } from '@/lib/auth-helpers';
import { AdSlotList } from './components/ad-slot-list';
import { CreateAdSlotButton } from './components/create-ad-slot-button';
import { getPublisherAdSlots } from './actions';

// Loading skeleton component
function AdSlotListSkeleton() {
  return (
    <div className="py-8 text-center text-[--color-muted]">Loading ad slots...</div>
  );
}

/**
 * Publisher Dashboard - Server Component
 *
 * Fetches ad slots server-side and displays them in a grid.
 * Includes functionality to create, edit, and delete ad slots.
 */
export default async function PublisherDashboard() {
  // Verify authentication
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect('/login');
  }

  // Verify user has 'publisher' role
  const roleData = await getUserRole(session.user.id);
  if (roleData.role !== 'publisher' || !roleData.publisherId) {
    redirect('/');
  }

  // Fetch ad slots server-side
  const adSlots = await getPublisherAdSlots();

  return (
    <div className="space-y-6">
      {/* Header with title and create button */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Ad Slots</h1>
        <CreateAdSlotButton />
      </div>

      {/* Ad slots grid with Suspense for loading state */}
      <Suspense fallback={<AdSlotListSkeleton />}>
        <AdSlotList adSlots={adSlots} />
      </Suspense>
    </div>
  );
}
