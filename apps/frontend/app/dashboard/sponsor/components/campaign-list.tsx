import type { Campaign } from '@/lib/types';
import { CampaignCard } from './campaign-card';
import { EmptyState } from '@/app/components/ui/empty-state';
import { CreateCampaignButton } from './create-campaign-button';

// Props interface for type safety
interface CampaignListProps {
  campaigns: Campaign[];
}

/**
 * Server Component: Displays a grid of campaign cards
 *
 * This component receives pre-fetched campaign data from the parent page,
 * which fetches data server-side. Benefits:
 * - No client-side JavaScript for data fetching
 * - Campaign data is included in initial HTML (better SEO)
 * - No network waterfall (HTML → JS → API)
 * - API URLs are hidden from the browser
 */
export function CampaignList({ campaigns }: CampaignListProps) {
  // Handle empty state with helpful messaging and action
  if (campaigns.length === 0) {
    return (
      <EmptyState
        icon="📢"
        title="No campaigns yet"
        description="Create your first campaign to start reaching publishers and growing your brand presence."
        action={<CreateCampaignButton />}
      />
    );
  }

  // Render campaign grid
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {campaigns.map((campaign) => (
        <CampaignCard key={campaign.id} campaign={campaign} />
      ))}
    </div>
  );
}
