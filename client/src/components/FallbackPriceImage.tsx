import { useCurrency } from '@/hooks/useCurrency';

interface FallbackPriceImageProps {
  src: string;
  alt: string;
  price: number; // Price in cents
  className?: string;
  overlayPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  overlayStyle?: 'badge' | 'banner' | 'subtle';
  onClick?: () => void;
}

/**
 * Simple CSS-based price overlay as fallback when canvas processing fails
 */
export default function FallbackPriceImage({
  src,
  alt,
  price,
  className = '',
  overlayPosition = 'bottom-right',
  overlayStyle = 'badge',
  onClick
}: FallbackPriceImageProps) {
  const { formatPrice } = useCurrency();

  const positionClasses = {
    'top-left': 'top-2 left-2',
    'top-right': 'top-2 right-2',
    'bottom-left': 'bottom-2 left-2',
    'bottom-right': 'bottom-2 right-2'
  };

  const styleClasses = {
    'banner': 'bg-black/80 text-white px-3 py-1 rounded-none',
    'subtle': 'bg-white/90 text-brown px-2 py-1 rounded-md shadow-sm',
    'badge': 'bg-gold/95 text-white px-2 py-1 rounded-md shadow-md'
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
      />
      <div 
        className={`absolute ${positionClasses[overlayPosition]} ${styleClasses[overlayStyle]} text-sm font-semibold`}
      >
        {formatPrice(price)}
      </div>
    </div>
  );
}