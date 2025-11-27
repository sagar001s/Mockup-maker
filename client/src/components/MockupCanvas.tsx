import { useRef, useEffect, useState, useCallback } from 'react';
import { ZoomIn, ZoomOut, Maximize, Grid3X3, Download, Move } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useMockupStore } from '@/lib/mockupStore';
import type { ImprintMethod } from '@shared/schema';

interface MockupCanvasProps {
  onExport?: () => void;
}

export function MockupCanvas({ onExport }: MockupCanvasProps) {
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const productRef = useRef<HTMLImageElement>(null);
  const [zoom, setZoom] = useState(1);
  const [showGrid, setShowGrid] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [productLoaded, setProductLoaded] = useState(false);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  const { 
    productImageUrl, 
    productMask,
    logoUrl, 
    logoPosition, 
    imprintMethod,
    setLogoPosition 
  } = useMockupStore();

  useEffect(() => {
    if (canvasContainerRef.current) {
      const updateSize = () => {
        if (canvasContainerRef.current) {
          setContainerSize({
            width: canvasContainerRef.current.offsetWidth,
            height: canvasContainerRef.current.offsetHeight,
          });
        }
      };
      updateSize();
      window.addEventListener('resize', updateSize);
      return () => window.removeEventListener('resize', updateSize);
    }
  }, []);

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.25, 3));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.5));
  const handleFit = () => setZoom(1);

  const getPositionFromEvent = useCallback((clientX: number, clientY: number) => {
    if (!canvasContainerRef.current) return { x: 0.5, y: 0.5 };
    
    const rect = canvasContainerRef.current.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width;
    const y = (clientY - rect.top) / rect.height;
    return { x, y };
  }, []);

  const isInsideLogoBounds = useCallback((x: number, y: number) => {
    const logoX = logoPosition.x;
    const logoY = logoPosition.y;
    const logoSize = logoPosition.scale * 0.4;
    
    return (
      Math.abs(x - logoX) < logoSize / 2 &&
      Math.abs(y - logoY) < logoSize / 2
    );
  }, [logoPosition]);

  const constrainPosition = useCallback((x: number, y: number) => {
    const margin = logoPosition.scale * 0.2;
    return {
      x: Math.max(margin, Math.min(1 - margin, x)),
      y: Math.max(margin, Math.min(1 - margin, y)),
    };
  }, [logoPosition.scale]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!logoUrl || !canvasContainerRef.current) return;
    
    const { x, y } = getPositionFromEvent(e.clientX, e.clientY);
    
    if (isInsideLogoBounds(x, y)) {
      e.preventDefault();
      setIsDragging(true);
      setDragStart({ x: x - logoPosition.x, y: y - logoPosition.y });
    }
  }, [logoUrl, logoPosition, getPositionFromEvent, isInsideLogoBounds]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging || !canvasContainerRef.current) return;
    
    const { x, y } = getPositionFromEvent(e.clientX, e.clientY);
    const newX = x - dragStart.x;
    const newY = y - dragStart.y;
    const constrained = constrainPosition(newX, newY);
    
    setLogoPosition({ x: constrained.x, y: constrained.y });
  }, [isDragging, dragStart, getPositionFromEvent, constrainPosition, setLogoPosition]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (!logoUrl || !canvasContainerRef.current || e.touches.length !== 1) return;
    
    const touch = e.touches[0];
    const { x, y } = getPositionFromEvent(touch.clientX, touch.clientY);
    
    if (isInsideLogoBounds(x, y)) {
      e.preventDefault();
      setIsDragging(true);
      setDragStart({ x: x - logoPosition.x, y: y - logoPosition.y });
    }
  }, [logoUrl, logoPosition, getPositionFromEvent, isInsideLogoBounds]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging || !canvasContainerRef.current || e.touches.length !== 1) return;
    
    const touch = e.touches[0];
    const { x, y } = getPositionFromEvent(touch.clientX, touch.clientY);
    const newX = x - dragStart.x;
    const newY = y - dragStart.y;
    const constrained = constrainPosition(newX, newY);
    
    setLogoPosition({ x: constrained.x, y: constrained.y });
  }, [isDragging, dragStart, getPositionFromEvent, constrainPosition, setLogoPosition]);

  const getLogoEffectStyles = useCallback((): React.CSSProperties => {
    const baseStyles: React.CSSProperties = {
      position: 'absolute',
      left: `${logoPosition.x * 100}%`,
      top: `${logoPosition.y * 100}%`,
      transform: `translate(-50%, -50%) rotate(${logoPosition.rotation}deg)`,
      width: `${logoPosition.scale * 80}%`,
      maxWidth: '80%',
      maxHeight: '80%',
      objectFit: 'contain',
      cursor: isDragging ? 'grabbing' : 'grab',
      pointerEvents: 'none',
      userSelect: 'none',
      transition: isDragging ? 'none' : 'filter 0.3s ease, opacity 0.3s ease',
    };

    switch (imprintMethod) {
      case 'print':
        return {
          ...baseStyles,
          filter: 'none',
          mixBlendMode: 'multiply',
          opacity: 0.95,
        };

      case 'laser-engrave':
        return {
          ...baseStyles,
          filter: 'grayscale(100%) contrast(1.4) brightness(0.7)',
          mixBlendMode: 'multiply',
          opacity: 0.85,
        };

      case 'embossed':
        return {
          ...baseStyles,
          filter: 'grayscale(30%) contrast(0.9) brightness(1.15) drop-shadow(2px 2px 0px rgba(0,0,0,0.25)) drop-shadow(-1px -1px 0px rgba(255,255,255,0.8))',
          mixBlendMode: 'overlay',
          opacity: 0.9,
        };

      case 'debossed':
        return {
          ...baseStyles,
          filter: 'grayscale(30%) contrast(0.85) brightness(0.85) drop-shadow(-1px -1px 0px rgba(255,255,255,0.3)) drop-shadow(2px 2px 3px rgba(0,0,0,0.5))',
          mixBlendMode: 'multiply',
          opacity: 0.85,
        };

      case 'metal-etch':
        return {
          ...baseStyles,
          filter: 'grayscale(100%) contrast(1.5) brightness(1.2) saturate(0.3)',
          mixBlendMode: 'hard-light',
          opacity: 0.75,
        };

      case 'wood-engrave':
        return {
          ...baseStyles,
          filter: 'sepia(80%) contrast(1.3) brightness(0.7) saturate(0.8)',
          mixBlendMode: 'multiply',
          opacity: 0.9,
        };

      case 'sticker':
        return {
          ...baseStyles,
          filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.2)) drop-shadow(0 1px 2px rgba(0,0,0,0.1))',
          mixBlendMode: 'normal',
          opacity: 1,
          borderRadius: '4px',
        };

      case 'uv-print':
        return {
          ...baseStyles,
          filter: 'saturate(1.15) brightness(1.08) contrast(1.05) drop-shadow(0 0 3px rgba(255,255,255,0.4))',
          mixBlendMode: 'normal',
          opacity: 0.95,
        };

      default:
        return baseStyles;
    }
  }, [logoPosition, imprintMethod, isDragging]);

  const handleExportClick = useCallback(() => {
    if (onExport) {
      onExport();
    }
  }, [onExport]);

  return (
    <Card className="flex-1 flex flex-col overflow-hidden" data-testid="card-canvas">
      <div className="flex items-center justify-between p-3 border-b gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs font-mono" data-testid="text-zoom-level">
            {Math.round(zoom * 100)}%
          </Badge>
          {showGrid && (
            <Badge variant="secondary" className="text-xs">Grid On</Badge>
          )}
          {logoUrl && (
            <Badge variant="outline" className="text-xs flex items-center gap-1">
              <Move className="w-3 h-3" />
              Drag to move
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => setShowGrid(!showGrid)}
                data-testid="button-toggle-grid"
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Toggle grid</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={handleZoomOut}
                data-testid="button-zoom-out"
              >
                <ZoomOut className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Zoom out</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={handleZoomIn}
                data-testid="button-zoom-in"
              >
                <ZoomIn className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Zoom in</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={handleFit}
                data-testid="button-fit"
              >
                <Maximize className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Fit to screen</TooltipContent>
          </Tooltip>
          {productImageUrl && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={handleExportClick}
                  data-testid="button-export"
                >
                  <Download className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Export mockup</TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 bg-muted/30 dark:bg-muted/10">
        <div 
          className="w-full h-full flex items-center justify-center"
          style={{ minHeight: '400px' }}
        >
          {productImageUrl ? (
            <div
              ref={canvasContainerRef}
              className={`relative bg-white dark:bg-zinc-800 rounded-lg shadow-lg overflow-hidden select-none ${
                showGrid ? 'bg-[linear-gradient(to_right,#e5e5e5_1px,transparent_1px),linear-gradient(to_bottom,#e5e5e5_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#333_1px,transparent_1px),linear-gradient(to_bottom,#333_1px,transparent_1px)] bg-[size:20px_20px]' : ''
              }`}
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: 'center',
                transition: 'transform 0.2s ease',
                maxWidth: '100%',
                maxHeight: '100%',
              }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleMouseUp}
              data-testid="canvas-preview"
            >
              <img
                ref={productRef}
                src={productImageUrl}
                alt="Product"
                className="max-w-full max-h-[60vh] object-contain"
                draggable={false}
                onLoad={() => setProductLoaded(true)}
                data-testid="img-product-canvas"
              />
              
              {logoUrl && productLoaded && (
                <img
                  src={logoUrl}
                  alt="Logo"
                  style={getLogoEffectStyles()}
                  draggable={false}
                  data-testid="img-logo-canvas"
                />
              )}

              {logoUrl && productLoaded && (
                <div
                  className="absolute border-2 border-primary/60 border-dashed rounded-sm pointer-events-none"
                  style={{
                    left: `${logoPosition.x * 100}%`,
                    top: `${logoPosition.y * 100}%`,
                    width: `${logoPosition.scale * 80}%`,
                    aspectRatio: '1',
                    transform: `translate(-50%, -50%) rotate(${logoPosition.rotation}deg)`,
                    opacity: isDragging ? 1 : 0,
                    transition: 'opacity 0.15s ease',
                  }}
                  data-testid="logo-bounding-box"
                >
                  <div className="absolute -top-1 -left-1 w-2.5 h-2.5 rounded-full bg-primary border-2 border-white dark:border-zinc-800" />
                  <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-primary border-2 border-white dark:border-zinc-800" />
                  <div className="absolute -bottom-1 -left-1 w-2.5 h-2.5 rounded-full bg-primary border-2 border-white dark:border-zinc-800" />
                  <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 rounded-full bg-primary border-2 border-white dark:border-zinc-800" />
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center p-8" data-testid="empty-canvas-state">
              <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-4">
                <svg 
                  className="w-12 h-12 text-muted-foreground" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={1.5} 
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" 
                  />
                </svg>
              </div>
              <h3 className="text-lg font-medium mb-2">No Product Selected</h3>
              <p className="text-sm text-muted-foreground max-w-xs">
                Upload a product image to get started. AI will automatically detect the product shape for precise logo placement.
              </p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
