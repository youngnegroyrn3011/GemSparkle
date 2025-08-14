import React from 'react';
import { Product } from '@shared/schema';

interface CategorySelectorProps {
  products: Product[];
  selectedCategory: string | null;
  onCategoryClick: (category: string) => void;
}

const CategorySelector: React.FC<CategorySelectorProps> = ({
  products,
  selectedCategory,
  onCategoryClick
}) => {
  const getProductsByCategory = () => {
    if (!products) return {};
    return {
      "healing": products.filter(p => p.category === "Healing Stones"),
      "birthstone": products.filter(p => p.category === "Birthstones"), 
      "rare": products.filter(p => p.category === "Rare Specimens"),
      "crystal": products.filter(p => p.category === "Raw Crystals"),
      "tumbled": products.filter(p => p.category === "Tumbled Stones"),
      "jewelry": products.filter(p => p.category === "Jewelry Grade"),
      "decorative": products.filter(p => p.category === "Decorative"),
      "collection": products.filter(p => p.category === "Collectors"),
    };
  };

  const categories = getProductsByCategory();

  const categoryConfig = [
    {
      key: "healing",
      name: "Healing Stones",
      description: "Gemstones for wellness and spiritual healing",
      image: "/attached_assets/Charoite_1754296426309.png",
      bgColor: "bg-light-blue",
      icon: "fas fa-heart",
      iconColor: "text-blue-600"
    },
    {
      key: "birthstone",
      name: "Birthstones",
      description: "Traditional monthly birthstone collection",
      image: "/attached_assets/Citrine_1754296426309.png",
      bgColor: "bg-dusty-pink",
      icon: "fas fa-star",
      iconColor: "text-yellow-600"
    },
    {
      key: "rare",
      name: "Rare Specimens",
      description: "Unique and collector-grade gemstones",
      image: "/attached_assets/Phantom quartz_1754296426310.png",
      bgColor: "bg-light-blue",
      icon: "fas fa-gem",
      iconColor: "text-purple-600"
    },
    {
      key: "crystal",
      name: "Raw Crystals",
      description: "Natural unpolished crystal formations",
      image: "/attached_assets/Smoky quartz_1754296426311.png",
      bgColor: "bg-sage-green",
      icon: "fas fa-leaf",
      iconColor: "text-green-600"
    }
  ];

  return (
    <section id="categories" className="py-16 bg-sage-green">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-serif font-bold text-brown mb-3">Shop by Collection</h3>
          <p className="text-base text-brown opacity-70 max-w-2xl mx-auto">
            Discover gemstones by their unique properties, colors, and metaphysical benefits.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {categoryConfig.map((category) => {
            const categoryProducts = categories[category.key] as Product[];
            const count = categoryProducts?.length || 0;
            
            if (count === 0) return null;

            return (
              <div 
                key={category.key}
                onClick={() => onCategoryClick(category.name)}
                className={`bg-white rounded-lg p-4 md:p-6 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer border-2 transform hover:scale-105 ${
                  selectedCategory === category.name ? "border-gold shadow-lg scale-105 bg-gold/10" : "border-soft-teal"
                }`}
              >
                <div className={`aspect-square ${category.bgColor} rounded-lg mb-4 flex items-center justify-center overflow-hidden relative`}>
                  <img 
                    src={category.image}
                    alt={`${category.name} Collection`}
                    className="w-full h-full object-cover rounded-lg hover:scale-110 transition-transform duration-300"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      const nextElement = e.currentTarget.nextElementSibling as HTMLElement;
                      if (nextElement) {
                        nextElement.style.display = 'flex';
                      }
                    }}
                  />
                  <div className={`hidden w-full h-full items-center justify-center ${category.bgColor} rounded-lg`}>
                    <i className={`${category.icon} text-3xl ${selectedCategory === category.name ? "text-gold" : category.iconColor}`}></i>
                  </div>
                </div>
                <h4 className="text-lg font-semibold text-brown mb-2">{category.name}</h4>
                <p className="text-brown opacity-70 text-sm mb-3">{category.description}</p>
                <div className="text-gold font-semibold text-sm">
                  {count} Items
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CategorySelector;