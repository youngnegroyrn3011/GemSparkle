import { useState, useEffect, createContext, useContext } from 'react';
import type { ReactNode } from 'react';

export interface Currency {
  code: string;
  symbol: string;
  name: string;
  flag: string;
}

export const currencies: Currency[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar', flag: '🇺🇸' },
  { code: 'EUR', symbol: '€', name: 'Euro', flag: '🇪🇺' },
  { code: 'GBP', symbol: '£', name: 'British Pound', flag: '🇬🇧' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', flag: '🇯🇵' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', flag: '🇨🇦' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', flag: '🇦🇺' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', flag: '🇨🇭' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', flag: '🇨🇳' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', flag: '🇮🇳' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', flag: '🇸🇬' },
  { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar', flag: '🇭🇰' },
  { code: 'SEK', symbol: 'kr', name: 'Swedish Krona', flag: '🇸🇪' },
  { code: 'NOK', symbol: 'kr', name: 'Norwegian Krone', flag: '🇳🇴' },
  { code: 'DKK', symbol: 'kr', name: 'Danish Krone', flag: '🇩🇰' }
];

interface CurrencyContextType {
  selectedCurrency: Currency;
  exchangeRates: Record<string, number>;
  isLoading: boolean;
  setSelectedCurrency: (currency: Currency) => void;
  convertPrice: (usdPrice: number) => number;
  formatPrice: (usdPrice: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
}

export function useCurrencyState() {
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>(() => {
    const saved = localStorage.getItem('selectedCurrency');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return currencies.find(c => c.code === parsed.code) || currencies[0];
      } catch {
        return currencies[0]; // Default to USD
      }
    }
    return currencies[0]; // Default to USD
  });

  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(false);

  // Fetch exchange rates
  useEffect(() => {
    const fetchRates = async () => {
      setIsLoading(true);
      try {
        // Use a free exchange rate API
        const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
        if (response.ok) {
          const data = await response.json();
          setExchangeRates(data.rates);
        } else {
          // Fallback rates if API fails
          setExchangeRates({
            USD: 1,
            EUR: 0.85,
            GBP: 0.73,
            JPY: 110,
            CAD: 1.25,
            AUD: 1.35,
            CHF: 0.92,
            CNY: 6.45,
            INR: 74.5,
            SGD: 1.35,
            HKD: 7.75,
            SEK: 8.75,
            NOK: 8.65,
            DKK: 6.35
          });
        }
      } catch (error) {
        console.warn('Failed to fetch exchange rates, using fallback rates');
        // Fallback rates
        setExchangeRates({
          USD: 1,
          EUR: 0.85,
          GBP: 0.73,
          JPY: 110,
          CAD: 1.25,
          AUD: 1.35,
          CHF: 0.92,
          CNY: 6.45,
          INR: 74.5,
          SGD: 1.35,
          HKD: 7.75,
          SEK: 8.75,
          NOK: 8.65,
          DKK: 6.35
        });
      }
      setIsLoading(false);
    };

    fetchRates();
    // Refresh rates every 30 minutes
    const interval = setInterval(fetchRates, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Save currency preference to localStorage
  useEffect(() => {
    localStorage.setItem('selectedCurrency', JSON.stringify(selectedCurrency));
  }, [selectedCurrency]);

  const convertPrice = (usdPrice: number): number => {
    const rate = exchangeRates[selectedCurrency.code] || 1;
    const convertedAmount = usdPrice * rate;
    
    // Ensure proper precision for different currencies
    if (selectedCurrency.code === 'JPY') {
      return Math.round(convertedAmount); // JPY doesn't use decimals
    } else {
      return Math.round(convertedAmount * 100) / 100; // Round to 2 decimal places
    }
  };

  const formatPrice = (usdPriceInCents: number): string => {
    // Convert cents to dollars first
    const usdPriceInDollars = usdPriceInCents / 100;
    const convertedPrice = convertPrice(usdPriceInDollars);
    const currency = selectedCurrency;
    
    // Format based on currency
    if (currency.code === 'JPY') {
      return `${currency.symbol}${Math.round(convertedPrice).toLocaleString()}`;
    } else {
      return `${currency.symbol}${convertedPrice.toFixed(2)}`;
    }
  };

  return {
    selectedCurrency,
    exchangeRates,
    isLoading,
    setSelectedCurrency,
    convertPrice,
    formatPrice
  };
}

// Export the context for the provider
export { CurrencyContext };