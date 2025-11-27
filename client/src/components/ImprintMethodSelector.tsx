import { 
  Sparkles, 
  Layers, 
  CircleDot, 
  CircleDashed,
  Gem,
  TreeDeciduous,
  Sticker,
  Sun
} from 'lucide-react';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useMockupStore } from '@/lib/mockupStore';
import type { ImprintMethod } from '@shared/schema';
import { imprintMethods, imprintMethodLabels, imprintMethodDescriptions } from '@shared/schema';

const methodIcons: Record<ImprintMethod, typeof Sparkles> = {
  'print': Sparkles,
  'laser-engrave': Gem,
  'embossed': Layers,
  'debossed': CircleDashed,
  'metal-etch': CircleDot,
  'wood-engrave': TreeDeciduous,
  'sticker': Sticker,
  'uv-print': Sun,
};

const methodColors: Record<ImprintMethod, string> = {
  'print': 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  'laser-engrave': 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400',
  'embossed': 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  'debossed': 'bg-stone-500/10 text-stone-600 dark:text-stone-400',
  'metal-etch': 'bg-slate-500/10 text-slate-600 dark:text-slate-400',
  'wood-engrave': 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  'sticker': 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  'uv-print': 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
};

interface ImprintMethodSelectorProps {
  disabled?: boolean;
  recommendedMethod?: ImprintMethod;
}

export function ImprintMethodSelector({ disabled, recommendedMethod }: ImprintMethodSelectorProps) {
  const { imprintMethod, setImprintMethod } = useMockupStore();

  const CurrentIcon = methodIcons[imprintMethod];

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium">Imprint Method</h3>
        {recommendedMethod && (
          <Badge variant="outline" className="text-xs">
            Recommended: {imprintMethodLabels[recommendedMethod]}
          </Badge>
        )}
      </div>
      
      <Select 
        value={imprintMethod} 
        onValueChange={(value) => setImprintMethod(value as ImprintMethod)}
        disabled={disabled}
      >
        <SelectTrigger 
          className="w-full"
          data-testid="select-imprint-method"
        >
          <SelectValue>
            <div className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded flex items-center justify-center ${methodColors[imprintMethod]}`}>
                <CurrentIcon className="w-3.5 h-3.5" />
              </div>
              <span>{imprintMethodLabels[imprintMethod]}</span>
            </div>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {imprintMethods.map((method) => {
            const Icon = methodIcons[method];
            const isRecommended = method === recommendedMethod;
            return (
              <SelectItem 
                key={method} 
                value={method}
                data-testid={`option-imprint-${method}`}
              >
                <div className="flex items-center gap-3 py-1">
                  <div className={`w-8 h-8 rounded flex items-center justify-center ${methodColors[method]}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{imprintMethodLabels[method]}</span>
                      {isRecommended && (
                        <Badge variant="secondary" className="text-xs px-1.5 py-0">Best</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {imprintMethodDescriptions[method]}
                    </p>
                  </div>
                </div>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>

      <div className="mt-4 p-3 rounded-md bg-muted/50">
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-md flex items-center justify-center flex-shrink-0 ${methodColors[imprintMethod]}`}>
            <CurrentIcon className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-medium">{imprintMethodLabels[imprintMethod]}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {imprintMethodDescriptions[imprintMethod]}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
