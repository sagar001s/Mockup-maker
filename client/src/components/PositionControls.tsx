import { 
  Move, 
  Maximize2, 
  RotateCw, 
  AlignCenter, 
  RotateCcw,
  RotateCw as ResetIcon
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useMockupStore } from '@/lib/mockupStore';
import { defaultLogoPosition } from '@shared/schema';

interface PositionControlsProps {
  disabled?: boolean;
}

export function PositionControls({ disabled }: PositionControlsProps) {
  const { logoPosition, setLogoPosition, logoUrl } = useMockupStore();

  const isDisabled = disabled || !logoUrl;

  const handleScaleChange = (value: number[]) => {
    setLogoPosition({ scale: value[0] / 100 });
  };

  const handleRotationChange = (value: number[]) => {
    setLogoPosition({ rotation: value[0] });
  };

  const handleCenter = () => {
    setLogoPosition({ x: 0.5, y: 0.5 });
  };

  const handleReset = () => {
    setLogoPosition(defaultLogoPosition);
  };

  const handleRotateLeft = () => {
    setLogoPosition({ rotation: logoPosition.rotation - 15 });
  };

  const handleRotateRight = () => {
    setLogoPosition({ rotation: logoPosition.rotation + 15 });
  };

  const scalePercent = Math.round(logoPosition.scale * 100);
  const rotationDegrees = Math.round(logoPosition.rotation);

  return (
    <Card className={`p-4 ${isDisabled ? 'opacity-50' : ''}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium">Position Controls</h3>
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={handleCenter}
                disabled={isDisabled}
                data-testid="button-center-logo"
              >
                <AlignCenter className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Center logo</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={handleReset}
                disabled={isDisabled}
                data-testid="button-reset-position"
              >
                <ResetIcon className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Reset position</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs flex items-center gap-2">
              <Maximize2 className="w-3.5 h-3.5" />
              Scale
            </Label>
            <span className="text-xs font-mono text-muted-foreground" data-testid="text-scale-value">
              {scalePercent}%
            </span>
          </div>
          <Slider
            value={[scalePercent]}
            onValueChange={handleScaleChange}
            min={10}
            max={100}
            step={1}
            disabled={isDisabled}
            data-testid="slider-scale"
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs flex items-center gap-2">
              <RotateCw className="w-3.5 h-3.5" />
              Rotation
            </Label>
            <span className="text-xs font-mono text-muted-foreground" data-testid="text-rotation-value">
              {rotationDegrees}°
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="icon"
              onClick={handleRotateLeft}
              disabled={isDisabled}
              data-testid="button-rotate-left"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </Button>
            <Slider
              value={[rotationDegrees]}
              onValueChange={handleRotationChange}
              min={-180}
              max={180}
              step={1}
              disabled={isDisabled}
              className="flex-1"
              data-testid="slider-rotation"
            />
            <Button 
              variant="outline" 
              size="icon"
              onClick={handleRotateRight}
              disabled={isDisabled}
              data-testid="button-rotate-right"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        <div className="pt-2 border-t">
          <p className="text-xs text-muted-foreground text-center">
            {isDisabled 
              ? 'Upload a logo to enable controls' 
              : 'Drag logo on canvas to move'}
          </p>
        </div>
      </div>
    </Card>
  );
}
