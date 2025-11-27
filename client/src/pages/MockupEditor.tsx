import { useState, useCallback } from 'react';
import { Header } from '@/components/Header';
import { ProductUploader } from '@/components/ProductUploader';
import { LogoUploader } from '@/components/LogoUploader';
import { ImprintMethodSelector } from '@/components/ImprintMethodSelector';
import { PositionControls } from '@/components/PositionControls';
import { MockupCanvas } from '@/components/MockupCanvas';
import { ProcessingIndicator } from '@/components/ProcessingIndicator';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from '@/components/ui/sheet';
import { 
  Upload, 
  Sliders, 
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Info,
  AlertCircle
} from 'lucide-react';
import { useMockupStore } from '@/lib/mockupStore';
import { useToast } from '@/hooks/use-toast';
import type { ImprintMethod } from '@shared/schema';

export default function MockupEditor() {
  const { toast } = useToast();
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [processingError, setProcessingError] = useState<string | null>(null);
  const [processingSuccess, setProcessingSuccess] = useState(false);
  const [recommendedMethod, setRecommendedMethod] = useState<ImprintMethod | undefined>();

  const { 
    productImageUrl, 
    isProcessing,
    processingStatus,
    setProductImage,
    setProductMask,
    setLogoUrl,
    setProcessing,
  } = useMockupStore();

  const handleProductUpload = useCallback(async (file: File) => {
    setProcessingError(null);
    setProcessingSuccess(false);
    setProcessingProgress(0);
    
    try {
      setProcessing(true, 'Uploading product image...');
      setProcessingProgress(10);

      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('/api/upload/product', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to upload product image');
      }

      const data = await response.json();
      
      if (!data.success || !data.url) {
        throw new Error(data.error || 'Upload failed');
      }

      setProductImage(data.url);
      setProcessingProgress(40);
      setProcessing(true, 'Analyzing product shape...');

      try {
        const detectResponse = await fetch('/api/detect-shape', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageUrl: data.url }),
        });

        if (detectResponse.ok) {
          const detectData = await detectResponse.json();
          if (detectData.success && detectData.mask) {
            setProductMask(detectData.mask);
          }
          if (detectData.recommendedMethod) {
            setRecommendedMethod(detectData.recommendedMethod as ImprintMethod);
          }
        }
      } catch (detectError) {
        console.warn('Shape detection failed, using fallback:', detectError);
      }

      setProcessingProgress(100);
      setProcessing(false);
      setProcessingSuccess(true);

      toast({
        title: 'Product uploaded',
        description: 'AI has analyzed your product. You can now add a logo.',
      });

    } catch (error) {
      console.error('Product upload error:', error);
      setProcessing(false);
      setProcessingError(error instanceof Error ? error.message : 'Upload failed');
      toast({
        title: 'Upload failed',
        description: error instanceof Error ? error.message : 'Please try again',
        variant: 'destructive',
      });
    }
  }, [setProductImage, setProductMask, setProcessing, toast]);

  const handleLogoUpload = useCallback(async (file: File) => {
    try {
      const formData = new FormData();
      formData.append('logo', file);

      const response = await fetch('/api/upload/logo', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to upload logo');
      }

      const data = await response.json();
      
      if (!data.success || !data.url) {
        throw new Error(data.error || 'Upload failed');
      }

      setLogoUrl(data.url);

      toast({
        title: 'Logo added',
        description: 'Drag to position, use controls to adjust size and rotation.',
      });

    } catch (error) {
      console.error('Logo upload error:', error);
      toast({
        title: 'Upload failed',
        description: error instanceof Error ? error.message : 'Please try again',
        variant: 'destructive',
      });
    }
  }, [setLogoUrl, toast]);

  const handleExport = useCallback(() => {
    toast({
      title: 'Export feature',
      description: 'High-resolution export coming in premium tier.',
    });
  }, [toast]);

  const handleUpgrade = useCallback(() => {
    toast({
      title: 'Premium features',
      description: 'Enhanced AI detection, multi-surface support, and HD exports.',
    });
  }, [toast]);

  const LeftPanel = () => (
    <div className="w-80 border-r bg-card flex flex-col h-full" data-testid="panel-left">
      <div className="p-4 border-b flex items-center justify-between gap-2">
        <h2 className="font-semibold flex items-center gap-2">
          <Upload className="w-4 h-4" />
          Uploads
        </h2>
        <Button 
          variant="ghost" 
          size="icon"
          className="lg:hidden"
          onClick={() => setLeftPanelOpen(false)}
          data-testid="button-close-left-panel"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
      </div>
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          <ProductUploader onUpload={handleProductUpload} />
          
          <ProcessingIndicator
            isProcessing={isProcessing}
            status={processingStatus}
            progress={processingProgress}
            error={processingError || undefined}
            success={processingSuccess}
          />

          <LogoUploader 
            onUpload={handleLogoUpload}
            disabled={!productImageUrl}
          />

          {!productImageUrl && (
            <Card className="p-4 bg-muted/50" data-testid="card-getting-started">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Getting Started</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Upload a product image first. Our AI will detect the product shape for precise logo placement.
                  </p>
                </div>
              </div>
            </Card>
          )}

          {productImageUrl && recommendedMethod && (
            <Card className="p-4 bg-primary/5 border-primary/20" data-testid="card-ai-recommendation">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-sm font-medium block">AI Recommendation</span>
                  <span className="text-xs text-muted-foreground mt-1 block">
                    Based on your product, we recommend using{' '}
                    <Badge variant="secondary" className="mx-1 inline-flex">
                      {recommendedMethod.replace('-', ' ')}
                    </Badge>{' '}
                    for best results.
                  </span>
                </div>
              </div>
            </Card>
          )}

          {processingError && (
            <Card className="p-4 bg-destructive/5 border-destructive/20" data-testid="card-error">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Error</p>
                  <p className="text-xs text-muted-foreground mt-1">{processingError}</p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </ScrollArea>
    </div>
  );

  const RightPanel = () => (
    <div className="w-96 border-l bg-card flex flex-col h-full" data-testid="panel-right">
      <div className="p-4 border-b flex items-center justify-between gap-2">
        <h2 className="font-semibold flex items-center gap-2">
          <Sliders className="w-4 h-4" />
          Controls
        </h2>
        <Button 
          variant="ghost" 
          size="icon"
          className="lg:hidden"
          onClick={() => setRightPanelOpen(false)}
          data-testid="button-close-right-panel"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          <ImprintMethodSelector 
            disabled={!productImageUrl}
            recommendedMethod={recommendedMethod}
          />
          <PositionControls disabled={!productImageUrl} />
        </div>
      </ScrollArea>
    </div>
  );

  return (
    <div className="h-screen flex flex-col bg-background" data-testid="mockup-editor">
      <Header onUpgrade={handleUpgrade} />
      
      <div className="flex-1 flex overflow-hidden">
        <div className="hidden lg:block">
          {leftPanelOpen ? (
            <LeftPanel />
          ) : (
            <Button 
              variant="ghost" 
              size="icon"
              className="m-2"
              onClick={() => setLeftPanelOpen(true)}
              data-testid="button-open-left-panel"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}
        </div>

        <div className="flex-1 flex flex-col min-w-0">
          <div className="lg:hidden p-2 flex items-center justify-between border-b bg-card gap-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2" data-testid="button-open-uploads-sheet">
                  <Upload className="w-4 h-4" />
                  Uploads
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 p-0">
                <SheetHeader className="p-4 border-b">
                  <SheetTitle className="flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    Uploads
                  </SheetTitle>
                </SheetHeader>
                <ScrollArea className="h-[calc(100vh-80px)] p-4">
                  <div className="space-y-4">
                    <ProductUploader onUpload={handleProductUpload} />
                    <ProcessingIndicator
                      isProcessing={isProcessing}
                      status={processingStatus}
                      progress={processingProgress}
                      error={processingError || undefined}
                      success={processingSuccess}
                    />
                    <LogoUploader 
                      onUpload={handleLogoUpload}
                      disabled={!productImageUrl}
                    />
                  </div>
                </ScrollArea>
              </SheetContent>
            </Sheet>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2" data-testid="button-open-controls-sheet">
                  <Sliders className="w-4 h-4" />
                  Controls
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 p-0">
                <SheetHeader className="p-4 border-b">
                  <SheetTitle className="flex items-center gap-2">
                    <Sliders className="w-4 h-4" />
                    Controls
                  </SheetTitle>
                </SheetHeader>
                <ScrollArea className="h-[calc(100vh-80px)] p-4">
                  <div className="space-y-4">
                    <ImprintMethodSelector 
                      disabled={!productImageUrl}
                      recommendedMethod={recommendedMethod}
                    />
                    <PositionControls disabled={!productImageUrl} />
                  </div>
                </ScrollArea>
              </SheetContent>
            </Sheet>
          </div>

          <div className="flex-1 p-2 md:p-4">
            <MockupCanvas onExport={handleExport} />
          </div>
        </div>

        <div className="hidden lg:block">
          {rightPanelOpen ? (
            <RightPanel />
          ) : (
            <Button 
              variant="ghost" 
              size="icon"
              className="m-2"
              onClick={() => setRightPanelOpen(true)}
              data-testid="button-open-right-panel"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
