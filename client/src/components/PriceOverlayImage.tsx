import { useRef, useEffect, useState } from 'react';
import { useCurrency } from '@/hooks/useCurrency';

interface PriceOverlayImageProps {
  src: string;
  alt: string;
  price: number; // Price in cents
  className?: string;
  overlayPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  overlayStyle?: 'badge' | 'banner' | 'subtle';
  onClick?: () => void;
}

export default function PriceOverlayImage({
  src,
  alt,
  price,
  className = '',
  overlayPosition = 'bottom-right',
  overlayStyle = 'badge',
  onClick
}: PriceOverlayImageProps) {
  const { formatPrice, selectedCurrency } = useCurrency();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsLoading(true);
    setHasError(false);

    const img = new Image();
    // Try without crossOrigin first for local images
    if (src.startsWith('http') && !src.includes(window.location.hostname)) {
      img.crossOrigin = 'anonymous';
    }
    
    img.onload = () => {
      // Set canvas dimensions to match image
      canvas.width = img.width;
      canvas.height = img.height;

      // Draw the original image
      ctx.drawImage(img, 0, 0);

      // Format the price text
      const priceText = formatPrice(price);
      
      // Configure overlay styling based on overlayStyle
      let fontSize, padding, borderRadius, backgroundColor, textColor, shadowBlur;
      
      switch (overlayStyle) {
        case 'banner':
          fontSize = Math.max(16, img.width * 0.04);
          padding = fontSize * 0.5;
          borderRadius = 0;
          backgroundColor = 'rgba(0, 0, 0, 0.8)';
          textColor = '#ffffff';
          shadowBlur = 2;
          break;
        case 'subtle':
          fontSize = Math.max(14, img.width * 0.03);
          padding = fontSize * 0.4;
          borderRadius = fontSize * 0.3;
          backgroundColor = 'rgba(255, 255, 255, 0.9)';
          textColor = '#2c1810';
          shadowBlur = 1;
          break;
        default: // badge
          fontSize = Math.max(15, img.width * 0.035);
          padding = fontSize * 0.5;
          borderRadius = fontSize * 0.4;
          backgroundColor = 'rgba(212, 175, 55, 0.95)'; // Gold color
          textColor = '#ffffff';
          shadowBlur = 3;
      }

      // Set font
      ctx.font = `bold ${fontSize}px Inter, sans-serif`;
      
      // Measure text
      const textMetrics = ctx.measureText(priceText);
      const textWidth = textMetrics.width;
      const textHeight = fontSize;

      // Calculate overlay dimensions
      const overlayWidth = textWidth + (padding * 2);
      const overlayHeight = textHeight + (padding * 1.5);

      // Calculate position based on overlayPosition
      let x, y;
      const margin = 10;
      
      switch (overlayPosition) {
        case 'top-left':
          x = margin;
          y = margin;
          break;
        case 'top-right':
          x = img.width - overlayWidth - margin;
          y = margin;
          break;
        case 'bottom-left':
          x = margin;
          y = img.height - overlayHeight - margin;
          break;
        default: // bottom-right
          x = img.width - overlayWidth - margin;
          y = img.height - overlayHeight - margin;
      }

      // Draw overlay background with shadow
      ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
      ctx.shadowBlur = shadowBlur;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;
      
      ctx.fillStyle = backgroundColor;
      ctx.beginPath();
      ctx.roundRect(x, y, overlayWidth, overlayHeight, borderRadius);
      ctx.fill();

      // Reset shadow for text
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;

      // Draw text
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(priceText, x + overlayWidth / 2, y + overlayHeight / 2);

      // Convert canvas to blob and create URL
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          setImageUrl(url);
          setIsLoading(false);
        }
      }, 'image/png', 0.95);
    };

    img.onerror = () => {
      console.warn('Image loading failed, falling back to original image:', src);
      setIsLoading(false);
      setHasError(true);
      // Fallback to original image without overlay
      setImageUrl(src);
    };

    img.src = src;

    // Cleanup function
    return () => {
      if (imageUrl && imageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [src, price, selectedCurrency.code, overlayPosition, overlayStyle, formatPrice]);

  // Cleanup effect for imageUrl
  useEffect(() => {
    return () => {
      if (imageUrl && imageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [imageUrl]);

  if (isLoading) {
    return (
      <div className={`bg-gray-200 animate-pulse flex items-center justify-center ${className}`}>
        <div className="text-gray-400 text-sm">Loading...</div>
      </div>
    );
  }

  // If there was an error with canvas, fall back to CSS overlay
  if (hasError) {
    return (
      <div className={`relative ${className}`} onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div 
          className={`absolute ${
            overlayPosition === 'top-left' ? 'top-2 left-2' :
            overlayPosition === 'top-right' ? 'top-2 right-2' :
            overlayPosition === 'bottom-left' ? 'bottom-2 left-2' :
            'bottom-2 right-2'
          } ${
            overlayStyle === 'banner' ? 'bg-black/80 text-white px-3 py-1' :
            overlayStyle === 'subtle' ? 'bg-white/90 text-brown px-2 py-1 rounded-md' :
            'bg-gold/95 text-white px-2 py-1 rounded-md'
          } text-sm font-semibold shadow-md`}
        >
          {formatPrice(price)}
        </div>
      </div>
    );
  }

  return (
    <>
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <img
        src={imageUrl || src}
        alt={alt}
        className={className}
        loading="lazy"
        onClick={onClick}
        style={{ cursor: onClick ? 'pointer' : 'default' }}
      />
    </>
  );
}