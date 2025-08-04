import { useState, useEffect } from "react";
import { Globe, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  region: string;
}

const SUPPORTED_LANGUAGES: Language[] = [
  { code: "en", name: "English", nativeName: "English", flag: "🇺🇸", region: "Global" },
  { code: "no", name: "Norwegian", nativeName: "Norsk", flag: "🇳🇴", region: "Norway" },
  { code: "sw", name: "Swahili", nativeName: "Kiswahili", flag: "🇰🇪", region: "Kenya" },
  { code: "af", name: "Afrikaans", nativeName: "Afrikaans", flag: "🇿🇦", region: "South Africa" },
  { code: "zu", name: "Zulu", nativeName: "isiZulu", flag: "🇿🇦", region: "South Africa" },
  { code: "fr", name: "French", nativeName: "Français", flag: "🇫🇷", region: "Europe/Africa" },
  { code: "de", name: "German", nativeName: "Deutsch", flag: "🇩🇪", region: "Europe" },
  { code: "es", name: "Spanish", nativeName: "Español", flag: "🇪🇸", region: "Global" },
  { code: "pt", name: "Portuguese", nativeName: "Português", flag: "🇵🇹", region: "Global" },
  { code: "ar", name: "Arabic", nativeName: "العربية", flag: "🇸🇦", region: "Middle East" },
  { code: "zh", name: "Chinese", nativeName: "中文", flag: "🇨🇳", region: "Asia" },
  { code: "ja", name: "Japanese", nativeName: "日本語", flag: "🇯🇵", region: "Asia" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", flag: "🇮🇳", region: "India" },
  { code: "ru", name: "Russian", nativeName: "Русский", flag: "🇷🇺", region: "Eastern Europe" }
];

interface LanguageSelectorProps {
  variant?: "header" | "footer" | "standalone";
  showRegion?: boolean;
}

export function LanguageSelector({ variant = "header", showRegion = false }: LanguageSelectorProps) {
  const [selectedLanguage, setSelectedLanguage] = useState<string>("en");

  useEffect(() => {
    // Check for saved language preference
    const savedLanguage = localStorage.getItem("gem-passion-language");
    if (savedLanguage && SUPPORTED_LANGUAGES.find(lang => lang.code === savedLanguage)) {
      setSelectedLanguage(savedLanguage);
    } else {
      // Try to detect browser language
      const browserLanguage = navigator.language.split("-")[0];
      if (SUPPORTED_LANGUAGES.find(lang => lang.code === browserLanguage)) {
        setSelectedLanguage(browserLanguage);
      }
    }
  }, []);

  const handleLanguageChange = (languageCode: string) => {
    setSelectedLanguage(languageCode);
    localStorage.setItem("gem-passion-language", languageCode);
    
    // Trigger language change event for other components to listen to
    window.dispatchEvent(new CustomEvent("languageChanged", { 
      detail: { language: languageCode }
    }));
  };

  const currentLanguage = SUPPORTED_LANGUAGES.find(lang => lang.code === selectedLanguage) || SUPPORTED_LANGUAGES[0];

  if (variant === "footer") {
    return (
      <div className="space-y-2">
        <h4 className="font-semibold text-cream mb-3 flex items-center gap-2">
          <Globe className="h-4 w-4" />
          Shop in Your Language
        </h4>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="outline" 
              className="w-full justify-start bg-transparent border-cream/30 text-cream hover:bg-cream/10"
            >
              <span className="mr-2">{currentLanguage.flag}</span>
              {currentLanguage.nativeName}
              {showRegion && (
                <span className="ml-auto text-xs text-cream/70">
                  {currentLanguage.region}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-64 max-h-80 overflow-y-auto">
            {SUPPORTED_LANGUAGES.map((language) => (
              <DropdownMenuItem
                key={language.code}
                onClick={() => handleLanguageChange(language.code)}
                className="flex items-center justify-between py-2"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">{language.flag}</span>
                  <div>
                    <div className="font-medium">{language.nativeName}</div>
                    <div className="text-xs text-muted-foreground">
                      {language.name} • {language.region}
                    </div>
                  </div>
                </div>
                {selectedLanguage === language.code && (
                  <Check className="h-4 w-4 text-gold" />
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm"
          className="gap-2 text-charcoal hover:text-gold hover:bg-cream/50"
        >
          <Globe className="h-4 w-4" />
          <span className="hidden sm:inline">{currentLanguage.flag}</span>
          <span className="hidden md:inline">{currentLanguage.nativeName}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 max-h-80 overflow-y-auto">
        <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground border-b">
          Choose Your Language
        </div>
        {SUPPORTED_LANGUAGES.map((language) => (
          <DropdownMenuItem
            key={language.code}
            onClick={() => handleLanguageChange(language.code)}
            className="flex items-center justify-between py-2"
          >
            <div className="flex items-center gap-3">
              <span className="text-lg">{language.flag}</span>
              <div>
                <div className="font-medium">{language.nativeName}</div>
                <div className="text-xs text-muted-foreground">
                  {language.name} • {language.region}
                </div>
              </div>
            </div>
            {selectedLanguage === language.code && (
              <Check className="h-4 w-4 text-gold" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}