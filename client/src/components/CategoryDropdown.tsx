import { useState } from 'react';
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/hooks/useLanguage";

interface CategoryDropdownProps {
  selectedCategory: string | null;
  onCategoryChange: (category: string | null) => void;
  isMobile?: boolean;
  productCounts?: Record<string, number>;
}

export default function CategoryDropdown({ 
  selectedCategory, 
  onCategoryChange, 
  isMobile = false,
  productCounts = {}
}: CategoryDropdownProps) {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const categories = [
    {
      id: 'healing',
      name: 'Healing Stones',
      icon: 'fas fa-heart',
      description: 'Therapeutic and metaphysical crystals',
      color: 'bg-green-100 text-green-700 border-green-200'
    },
    {
      id: 'birthstone',
      name: 'Birthstones',
      icon: 'fas fa-birthday-cake',
      description: 'Traditional monthly gemstones',
      color: 'bg-purple-100 text-purple-700 border-purple-200'
    },
    {
      id: 'rare',
      name: 'Rare Specimens',
      icon: 'fas fa-star',
      description: 'Unique and collectible stones',
      color: 'bg-gold-100 text-gold-700 border-gold-200'
    },
    {
      id: 'crystal',
      name: 'Raw Crystals',
      icon: 'fas fa-gem',
      description: 'Natural unprocessed crystals',
      color: 'bg-blue-100 text-blue-700 border-blue-200'
    },
    {
      id: 'tumbled',
      name: 'Tumbled Stones',
      icon: 'fas fa-circle',
      description: 'Smooth polished gemstones',
      color: 'bg-gray-100 text-gray-700 border-gray-200'
    },
    {
      id: 'jewelry',
      name: 'Jewelry Grade',
      icon: 'fas fa-ring',
      description: 'Cut and polished for jewelry',
      color: 'bg-pink-100 text-pink-700 border-pink-200'
    },
    {
      id: 'decorative',
      name: 'Decorative',
      icon: 'fas fa-home',
      description: 'Home decoration pieces',
      color: 'bg-indigo-100 text-indigo-700 border-indigo-200'
    },
    {
      id: 'collection',
      name: 'Collectors',
      icon: 'fas fa-archive',
      description: 'Rare collectors items',
      color: 'bg-orange-100 text-orange-700 border-orange-200'
    }
  ];

  const handleCategorySelect = (categoryId: string | null) => {
    onCategoryChange(categoryId);
    setIsOpen(false);
  };

  const selectedCategoryData = categories.find(cat => cat.id === selectedCategory);

  return (
    <div className={`${isMobile ? 'w-full' : ''}`}>
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className={`${isMobile ? 'w-full justify-between' : 'min-w-48'} bg-white border-soft-teal text-brown hover:bg-cream hover:border-bronze transition-all`}
          >
            <div className="flex items-center gap-2">
              <i className={selectedCategoryData?.icon || 'fas fa-filter'} />
              <span className="font-medium">
                {selectedCategoryData?.name || 'All Categories'}
              </span>
              {selectedCategory && productCounts[selectedCategory] && (
                <Badge variant="secondary" className="ml-1 bg-gold text-white">
                  {productCounts[selectedCategory]}
                </Badge>
              )}
            </div>
            <i className={`fas fa-chevron-${isOpen ? 'up' : 'down'} ml-2 transition-transform`} />
          </Button>
        </DropdownMenuTrigger>
        
        <DropdownMenuContent 
          className={`${isMobile ? 'w-80' : 'w-72'} bg-white border-soft-teal shadow-lg`}
          align={isMobile ? "start" : "center"}
        >
          {/* All Categories Option */}
          <DropdownMenuItem
            onClick={() => handleCategorySelect(null)}
            className={`cursor-pointer p-3 hover:bg-cream transition-colors ${
              !selectedCategory ? 'bg-dusty-pink' : ''
            }`}
          >
            <div className="flex items-center gap-3 w-full">
              <div className="w-8 h-8 rounded-full bg-brown flex items-center justify-center">
                <i className="fas fa-th-large text-white text-sm" />
              </div>
              <div className="flex-1">
                <div className="font-medium text-brown">All Categories</div>
                <div className="text-xs text-brown/70">View all gemstones</div>
              </div>
              {!selectedCategory && (
                <i className="fas fa-check text-bronze" />
              )}
            </div>
          </DropdownMenuItem>

          <DropdownMenuSeparator className="bg-soft-teal/30" />

          {/* Category Options */}
          {categories.map((category) => (
            <DropdownMenuItem
              key={category.id}
              onClick={() => handleCategorySelect(category.id)}
              className={`cursor-pointer p-3 hover:bg-cream transition-colors ${
                selectedCategory === category.id ? 'bg-dusty-pink' : ''
              }`}
            >
              <div className="flex items-center gap-3 w-full">
                <div className={`w-8 h-8 rounded-full ${category.color.replace('text-', 'bg-').replace('border-', '')} flex items-center justify-center`}>
                  <i className={`${category.icon} text-white text-sm`} />
                </div>
                <div className="flex-1">
                  <div className="font-medium text-brown">{category.name}</div>
                  <div className="text-xs text-brown/70">{category.description}</div>
                </div>
                <div className="flex items-center gap-2">
                  {productCounts[category.id] && (
                    <Badge variant="outline" className="text-xs border-bronze text-bronze">
                      {productCounts[category.id]}
                    </Badge>
                  )}
                  {selectedCategory === category.id && (
                    <i className="fas fa-check text-bronze" />
                  )}
                </div>
              </div>
            </DropdownMenuItem>
          ))}

          <DropdownMenuSeparator className="bg-soft-teal/30" />
          
          {/* Clear Filter Option */}
          {selectedCategory && (
            <DropdownMenuItem
              onClick={() => handleCategorySelect(null)}
              className="cursor-pointer p-3 hover:bg-red-50 text-red-600 hover:text-red-700 transition-colors"
            >
              <div className="flex items-center gap-3 w-full">
                <i className="fas fa-times-circle" />
                <span className="font-medium">Clear Filter</span>
              </div>
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}