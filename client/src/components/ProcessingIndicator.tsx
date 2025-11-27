import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Card } from '@/components/ui/card';

interface ProcessingIndicatorProps {
  isProcessing: boolean;
  status: string;
  progress?: number;
  error?: string;
  success?: boolean;
}

export function ProcessingIndicator({ 
  isProcessing, 
  status, 
  progress,
  error,
  success 
}: ProcessingIndicatorProps) {
  if (!isProcessing && !error && !success) return null;

  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        {isProcessing && (
          <Loader2 className="w-5 h-5 animate-spin text-primary flex-shrink-0" />
        )}
        {success && !isProcessing && (
          <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
        )}
        {error && (
          <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
        )}
        
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate" data-testid="text-processing-status">
            {error || status || (success ? 'Product ready' : 'Processing...')}
          </p>
          {isProcessing && progress !== undefined && (
            <Progress value={progress} className="mt-2 h-1" />
          )}
        </div>
      </div>
    </Card>
  );
}
