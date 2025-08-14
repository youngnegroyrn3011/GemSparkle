import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import type { ProductImage } from "@/lib/types";
import PriceOverlayImage from "./PriceOverlayImage";

interface ProductImageGalleryProps {
  productId: string;
  productName: string;
  fallbackImage?: string;
  className?: string;
  price?: number; // Price in cents for overlay
  showPriceOverlay?: boolean;
  overlayPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  overlayStyle?: 'badge' | 'banner' | 'subtle';
}

export function ProductImageGallery({ 
  productId, 
  productName, 
  fallbackImage, 
  className = "",
  price,
  showPriceOverlay = false,
  overlayPosition = 'bottom-right',
  overlayStyle = 'badge'
}: ProductImageGalleryProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [showFullscreen, setShowFullscreen] = useState(false);

  // Fetch product images
  const { data: images = [], isLoading } = useQuery<ProductImage[]>({
    queryKey: ["/api/products", productId, "images"],
  });

  // Auto-advance slideshow when hovered and multiple images exist
  useEffect(() => {
    if (!isHovered || images.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }, 2000); // Change image every 2 seconds

    return () => clearInterval(interval);
  }, [isHovered, images.length]);

  // Reset to first image when images change
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [productId]);

  // Determine which images to display
  const displayImages = images.length > 0 ? images : (fallbackImage ? [{ id: 'fallback', productId, imageUrl: fallbackImage, altText: productName, sortOrder: 0, createdAt: new Date() }] : []);
  const currentImage = displayImages[currentImageIndex];

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % displayImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + displayImages.length) % displayImages.length);
  };

  const goToImage = (index: number) => {
    setCurrentImageIndex(index);
  };

  if (isLoading) {
    return (
      <div className={`relative bg-gray-200 dark:bg-gray-700 animate-pulse ${className}`}>
        <div className="w-full h-full flex items-center justify-center">
          <span className="text-gray-400">Loading...</span>
        </div>
      </div>
    );
  }

  if (displayImages.length === 0) {
    return (
      <div className={`relative bg-gray-200 dark:bg-gray-700 ${className}`}>
        <div className="w-full h-full flex items-center justify-center">
          <span className="text-gray-400">No image available</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div 
        className={`relative group cursor-pointer overflow-hidden ${className}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => setShowFullscreen(true)}
      >
        {/* Main Image with Optional Price Overlay */}
        {showPriceOverlay && price ? (
          <PriceOverlayImage
            src={currentImage.imageUrl}
            alt={currentImage.altText || `${productName} - Image ${currentImageIndex + 1}`}
            price={price}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            overlayPosition={overlayPosition}
            overlayStyle={overlayStyle}
          />
        ) : (
          <img
            src={currentImage.imageUrl}
            alt={currentImage.altText || `${productName} - Image ${currentImageIndex + 1}`}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        )}

        {/* Image Counter and Expand Icon */}
        {displayImages.length > 1 && (
          <div className="absolute top-3 right-3 bg-black/70 text-white px-2 py-1 rounded text-sm">
            {currentImageIndex + 1} / {displayImages.length}
          </div>
        )}

        <div className="absolute top-3 left-3 bg-black/70 text-white p-2 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <Expand className="h-4 w-4" />
        </div>

        {/* Navigation Arrows (show only when multiple images and hovered) */}
        {displayImages.length > 1 && isHovered && (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                prevImage();
              }}
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/70 text-white p-2 rounded-full hover:bg-black/90 transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                nextImage();
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/70 text-white p-2 rounded-full hover:bg-black/90 transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Hover hint */}
        {displayImages.length > 1 && !isHovered && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/70 text-white px-3 py-1 rounded text-sm opacity-80">
            Hover to view more photos
          </div>
        )}

        {/* Thumbnail dots */}
        {displayImages.length > 1 && isHovered && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
            {displayImages.map((_, index) => (
              <button
                key={index}
                onClick={(e) => {
                  e.stopPropagation();
                  goToImage(index);
                }}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentImageIndex 
                    ? 'bg-white' 
                    : 'bg-white/50 hover:bg-white/75'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Modal */}
      {showFullscreen && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setShowFullscreen(false)}
        >
          <div className="relative max-w-5xl max-h-full">
            <img
              src={currentImage.imageUrl}
              alt={currentImage.altText || `${productName} - Image ${currentImageIndex + 1}`}
              className="max-w-full max-h-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            
            {/* Close button */}
            <button
              onClick={() => setShowFullscreen(false)}
              className="absolute top-4 right-4 bg-black/70 text-white p-2 rounded-full hover:bg-black/90 transition-colors"
            >
              ✕
            </button>

            {/* Navigation in fullscreen */}
            {displayImages.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    prevImage();
                  }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/70 text-white p-3 rounded-full hover:bg-black/90 transition-colors"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    nextImage();
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/70 text-white p-3 rounded-full hover:bg-black/90 transition-colors"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>

                {/* Image counter in fullscreen */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/70 text-white px-4 py-2 rounded">
                  {currentImageIndex + 1} of {displayImages.length}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}