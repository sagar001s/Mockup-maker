import { Sparkles, Crown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useMockupStore } from '@/lib/mockupStore';

interface TierBadgeProps {
  showUpgrade?: boolean;
  onUpgrade?: () => void;
}

export function TierBadge({ showUpgrade = true, onUpgrade }: TierBadgeProps) {
  const { isPremium, setPremium } = useMockupStore();

  if (isPremium) {
    return (
      <Badge 
        className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 gap-1"
        data-testid="badge-premium"
      >
        <Crown className="w-3 h-3" />
        Premium
      </Badge>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Badge 
        variant="secondary" 
        className="gap-1"
        data-testid="badge-free-tier"
      >
        <Sparkles className="w-3 h-3" />
        Free Tier
      </Badge>
      {showUpgrade && (
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-xs h-6"
          onClick={onUpgrade}
          data-testid="button-upgrade"
        >
          Upgrade
        </Button>
      )}
    </div>
  );
}
