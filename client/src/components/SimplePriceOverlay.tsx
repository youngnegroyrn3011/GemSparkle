import { useCurrency } from '@/hooks/useCurrency';

interface SimplePriceOverlayProps {
  src: string;
  alt: string;
  price: number; // Price in cents
  className?: string;
  overlayPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  overlayStyle?: 'badge' | 'banner' | 'subtle';
  onClick?: () => void;
}

/**
 * Simple, reliable CSS-based price overlay for product images
 * This is a lightweight alternative to canvas-based overlays
 */
export default function SimplePriceOverlay({
  src,
  alt,
  price,
  className = '',
  overlayPosition = 'bottom-right',
  overlayStyle = 'badge',
  onClick
}: SimplePriceOverlayProps) {
  const { formatPrice } = useCurrency();

  const getPositionClasses = () => {
    switch (overlayPosition) {
      case 'top-left': return 'top-2 left-2';
      case 'top-right': return 'top-2 right-2';
      case 'bottom-left': return 'bottom-2 left-2';
      default: return 'bottom-2 right-2';
    }
  };

  const getStyleClasses = () => {
    switch (overlayStyle) {
      case 'banner': return 'bg-black/80 text-white px-3 py-1 rounded-none';
      case 'subtle': return 'bg-white/90 text-brown px-2 py-1 rounded-md shadow-sm border border-brown/10';
      default: return 'bg-gold/95 text-white px-2 py-1 rounded-md shadow-md';
    }
  };

  return (
    <div 
      className={`relative ${className}`} 
      onClick={onClick} 
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
        loading="lazy"
        onError={(e) => {
          console.warn('Image failed to load:', src);
          // Don't break the UI on image errors
        }}
      />
      <div 
        className={`absolute ${getPositionClasses()} ${getStyleClasses()} text-sm font-semibold z-10`}
      >
        {formatPrice(price)}
      </div>
    </div>
  );
}