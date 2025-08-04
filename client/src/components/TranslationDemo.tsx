import { useTranslator } from '@/hooks/useTranslator';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

/**
 * Translation Demo Component
 * 
 * This component demonstrates how to use the comprehensive translation system.
 * It shows various translation methods and how they work with different content types.
 */
export function TranslationDemo() {
  const { translate, translateMultiple, smartTranslate, currentLanguage } = useTranslator();
  const { setLanguage } = useLanguage();

  // Example texts to demonstrate translation
  const sampleTexts = [
    "Welcome to Gem Passion",
    "Add to Cart",
    "Our Premium Collection",
    "Contact our expert gemstone consultants",
    "Healing Stones",
    "Birthstones",
    "Free shipping worldwide"
  ];

  const translatedTexts = translateMultiple(sampleTexts);

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">
          {translate("Translation System Demo")}
        </CardTitle>
        <p className="text-center text-muted-foreground">
          {translate("Current Language")}: <strong>{currentLanguage.toUpperCase()}</strong>
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Language Switcher */}
        <div className="flex flex-wrap gap-2 justify-center">
          <Button
            variant={currentLanguage === 'en' ? 'default' : 'outline'}
            onClick={() => setLanguage('en')}
            size="sm"
          >
            English
          </Button>
          <Button
            variant={currentLanguage === 'no' ? 'default' : 'outline'}
            onClick={() => setLanguage('no')}
            size="sm"
          >
            Norwegian
          </Button>
          <Button
            variant={currentLanguage === 'sw' ? 'default' : 'outline'}
            onClick={() => setLanguage('sw')}
            size="sm"
          >
            Swahili
          </Button>
          <Button
            variant={currentLanguage === 'af' ? 'default' : 'outline'}
            onClick={() => setLanguage('af')}
            size="sm"
          >
            Afrikaans
          </Button>
        </div>

        {/* Translation Examples */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-semibold mb-3">
              {translate("Original English Text")}
            </h3>
            <div className="space-y-2">
              {sampleTexts.map((text, index) => (
                <div key={index} className="p-2 bg-gray-50 rounded text-sm">
                  {text}
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-3">
              {translate("Translated Text")}
            </h3>
            <div className="space-y-2">
              {translatedTexts.map((text, index) => (
                <div key={index} className="p-2 bg-blue-50 rounded text-sm font-medium">
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Smart Translation Examples */}
        <div className="border-t pt-6">
          <h3 className="text-lg font-semibold mb-3">
            {translate("Smart Translation Features")}
          </h3>
          
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-600">
                {translate("E-commerce Terms")}:
              </p>
              <div className="space-y-1 text-sm">
                <div>{smartTranslate("Add to Cart")}</div>
                <div>{smartTranslate("In Stock")}</div>
                <div>{smartTranslate("Out of Stock")}</div>
                <div>{smartTranslate("Checkout")}</div>
              </div>
            </div>
            
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-600">
                {translate("Gemstone Categories")}:
              </p>
              <div className="space-y-1 text-sm">
                <div>{smartTranslate("Healing Stones")}</div>
                <div>{smartTranslate("Birthstones")}</div>
                <div>{smartTranslate("Rare Specimens")}</div>
                <div>{smartTranslate("Raw Crystals")}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Usage Instructions */}
        <div className="border-t pt-6 bg-amber-50 p-4 rounded-lg">
          <h3 className="text-lg font-semibold mb-3">
            {translate("How to Use Translation System")}
          </h3>
          <div className="text-sm space-y-2">
            <p><strong>1. Import the hook:</strong></p>
            <code className="block bg-gray-100 p-2 rounded text-xs">
              import &#123; useTranslator &#125; from '@/hooks/useTranslator';
            </code>
            
            <p><strong>2. Use in component:</strong></p>
            <code className="block bg-gray-100 p-2 rounded text-xs">
              const &#123; translate &#125; = useTranslator();<br/>
              const translatedText = translate("Hello World");
            </code>
            
            <p><strong>3. For multiple texts:</strong></p>
            <code className="block bg-gray-100 p-2 rounded text-xs">
              const [hello, world] = translateMultiple(["Hello", "World"]);
            </code>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}