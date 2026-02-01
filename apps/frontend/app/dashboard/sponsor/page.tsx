import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { auth } from '@/auth';
import { getUserRole } from '@/lib/auth-helpers';
import { CampaignList } from './components/campaign-list';
import { CreateCampaignButton } from './components/create-campaign-button';
import { getSponsorCampaigns } from './actions';

// Loading skeleton component
function CampaignListSkeleton() {
  return (
    <div className="py-8 text-center text-[--color-muted]">Loading campaigns...</div>
  );
}

/**
 * Sponsor Dashboard - Server Component
 *
 * Fetches campaigns server-side and displays them in a grid.
 * Includes functionality to create, edit, and delete campaigns.
 */
export default async function SponsorDashboard() {
  // Verify authentication
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect('/login');
  }

  // Verify user has 'sponsor' role
  const roleData = await getUserRole(session.user.id);
  if (roleData.role !== 'sponsor' || !roleData.sponsorId) {
    redirect('/');
  }

  // Fetch campaigns server-side using Server Action
  // The action reads auth from cookies automatically
  const campaigns = await getSponsorCampaigns();

  return (
    <div className="space-y-6">
      {/* Header with title and create button */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Campaigns</h1>
        <CreateCampaignButton />
      </div>

      {/* Campaign grid with Suspense for loading state */}
      <Suspense fallback={<CampaignListSkeleton />}>
        <CampaignList campaigns={campaigns} />
      </Suspense>
    </div>
  );
}
