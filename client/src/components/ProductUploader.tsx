import { useCallback, useState } from 'react';
import { Upload, ImageIcon, X, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useMockupStore } from '@/lib/mockupStore';

interface ProductUploaderProps {
  onUpload: (file: File) => Promise<void>;
}

export function ProductUploader({ onUpload }: ProductUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const { productImageUrl, isProcessing, processingStatus, setProductImage, resetAll } = useMockupStore();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        setIsUploading(true);
        try {
          await onUpload(file);
        } finally {
          setIsUploading(false);
        }
      }
    }
  }, [onUpload]);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setIsUploading(true);
      try {
        await onUpload(files[0]);
      } finally {
        setIsUploading(false);
      }
    }
    e.target.value = '';
  }, [onUpload]);

  const handleRemove = useCallback(() => {
    resetAll();
  }, [resetAll]);

  if (productImageUrl) {
    return (
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium">Product Image</h3>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleRemove}
            data-testid="button-remove-product"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
        <div className="relative aspect-square rounded-md overflow-hidden bg-muted">
          <img 
            src={productImageUrl} 
            alt="Product" 
            className="w-full h-full object-contain"
            data-testid="img-product-preview"
          />
          {isProcessing && (
            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <span className="text-sm text-muted-foreground">{processingStatus}</span>
            </div>
          )}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            Shape Detected
          </Badge>
        </div>
      </Card>
    );
  }

  return (
    <Card 
      className={`p-6 transition-all duration-200 ${
        isDragging ? 'border-primary border-2 bg-primary/5' : 'border-2 border-dashed'
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      data-testid="dropzone-product"
    >
      <div className="flex flex-col items-center justify-center min-h-48 gap-4">
        {isUploading ? (
          <>
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="text-sm text-muted-foreground">Uploading...</p>
          </>
        ) : (
          <>
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <Upload className="w-8 h-8 text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium mb-1">Drop product image or click to browse</p>
              <p className="text-xs text-muted-foreground">Supports JPG, PNG, WebP</p>
            </div>
            <label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
                data-testid="input-product-file"
              />
              <Button variant="outline" asChild className="cursor-pointer">
                <span>
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Select Image
                </span>
              </Button>
            </label>
          </>
        )}
      </div>
    </Card>
  );
}
