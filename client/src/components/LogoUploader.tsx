import { useCallback, useState } from 'react';
import { Upload, FileImage, X, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useMockupStore } from '@/lib/mockupStore';

interface LogoUploaderProps {
  onUpload: (file: File) => Promise<void>;
  disabled?: boolean;
}

export function LogoUploader({ onUpload, disabled }: LogoUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const { logoUrl, setLogoUrl, resetLogo } = useMockupStore();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (disabled) return;

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      const validTypes = ['image/png', 'image/svg+xml'];
      if (validTypes.includes(file.type)) {
        setIsUploading(true);
        try {
          await onUpload(file);
        } finally {
          setIsUploading(false);
        }
      }
    }
  }, [onUpload, disabled]);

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
    resetLogo();
  }, [resetLogo]);

  if (logoUrl) {
    return (
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium">Logo</h3>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleRemove}
            data-testid="button-remove-logo"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="aspect-square rounded-md overflow-hidden bg-muted p-2 flex items-center justify-center">
            <img 
              src={logoUrl} 
              alt="Logo" 
              className="max-w-full max-h-full object-contain"
              data-testid="img-logo-preview"
            />
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 flex-wrap">
          <Badge variant="secondary" className="text-xs">PNG/SVG</Badge>
          <Badge variant="outline" className="text-xs">Transparent</Badge>
        </div>
      </Card>
    );
  }

  return (
    <Card 
      className={`p-4 transition-all duration-200 ${
        isDragging ? 'border-primary border-2 bg-primary/5' : 'border-2 border-dashed'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      data-testid="dropzone-logo"
    >
      <div className="flex flex-col items-center justify-center min-h-32 gap-3">
        {isUploading ? (
          <>
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p className="text-xs text-muted-foreground">Uploading...</p>
          </>
        ) : (
          <>
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
              <FileImage className="w-6 h-6 text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="text-xs font-medium mb-1">
                {disabled ? 'Upload product first' : 'Drop logo here'}
              </p>
              <p className="text-xs text-muted-foreground">PNG, SVG</p>
            </div>
            {!disabled && (
              <label>
                <input
                  type="file"
                  accept="image/png,image/svg+xml"
                  onChange={handleFileChange}
                  className="sr-only"
                  data-testid="input-logo-file"
                />
                <Button variant="outline" size="sm" asChild className="cursor-pointer">
                  <span>
                    <Upload className="w-3 h-3 mr-1" />
                    Browse
                  </span>
                </Button>
              </label>
            )}
          </>
        )}
      </div>
    </Card>
  );
}
