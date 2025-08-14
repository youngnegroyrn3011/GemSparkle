import axios from 'axios';
import { db } from './db';
import { currencies, type Currency, type InsertCurrency } from '@shared/schema';
import { eq } from 'drizzle-orm';

interface ExchangeRateResponse {
  base: string;
  date: string;
  rates: Record<string, number>;
}

export class CurrencyService {
  private static readonly DEFAULT_CURRENCIES = [
    { code: 'USD', name: 'US Dollar', symbol: '$', exchangeRate: 10000 }, // Base currency (1.0000)
    { code: 'EUR', name: 'Euro', symbol: '€', exchangeRate: 9200 }, // Example rate
    { code: 'GBP', name: 'British Pound', symbol: '£', exchangeRate: 8000 },
    { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh', exchangeRate: 1300000 }, // 130 KES = 1 USD
    { code: 'ZAR', name: 'South African Rand', symbol: 'R', exchangeRate: 180000 }, // 18 ZAR = 1 USD
    { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', exchangeRate: 110000 }, // 11 NOK = 1 USD
  ];

  /**
   * Initialize default currencies in the database
   */
  static async initializeCurrencies(): Promise<void> {
    try {
      const existingCurrencies = await db.select().from(currencies);
      
      if (existingCurrencies.length === 0) {
        console.log('Initializing default currencies...');
        
        for (const currency of this.DEFAULT_CURRENCIES) {
          await db.insert(currencies).values({
            ...currency,
            isActive: true,
          }).onConflictDoNothing();
        }
        
        console.log('Default currencies initialized');
      }
    } catch (error) {
      console.error('Failed to initialize currencies:', error);
    }
  }

  /**
   * Update exchange rates from external API
   */
  static async updateExchangeRates(): Promise<void> {
    try {
      // Free tier API - replace with your preferred exchange rate API
      const response = await axios.get<ExchangeRateResponse>(
        'https://api.exchangerate-api.com/v4/latest/USD',
        { timeout: 10000 }
      );

      const rates = response.data.rates;
      
      for (const currency of this.DEFAULT_CURRENCIES) {
        if (currency.code === 'USD') continue; // Skip base currency
        
        const rate = rates[currency.code];
        if (rate) {
          // Convert to basis points (rate * 10000)
          const rateInBasisPoints = Math.round(rate * 10000);
          
          await db
            .update(currencies)
            .set({ 
              exchangeRate: rateInBasisPoints,
              lastUpdated: new Date()
            })
            .where(eq(currencies.code, currency.code));
        }
      }
      
      console.log('Exchange rates updated successfully');
    } catch (error) {
      console.error('Failed to update exchange rates:', error);
      // Continue with cached rates if API fails
    }
  }

  /**
   * Get all active currencies
   */
  static async getActiveCurrencies(): Promise<Currency[]> {
    return await db
      .select()
      .from(currencies)
      .where(eq(currencies.isActive, true));
  }

  /**
   * Get specific currency by code
   */
  static async getCurrency(code: string): Promise<Currency | undefined> {
    const [currency] = await db
      .select()
      .from(currencies)
      .where(eq(currencies.code, code));
    
    return currency;
  }

  /**
   * Convert amount from one currency to another
   */
  static async convertCurrency(
    amount: number,
    fromCurrency: string,
    toCurrency: string
  ): Promise<{ convertedAmount: number; exchangeRate: number } | null> {
    try {
      if (fromCurrency === toCurrency) {
        return { convertedAmount: amount, exchangeRate: 1.0 };
      }

      const [from, to] = await Promise.all([
        this.getCurrency(fromCurrency),
        this.getCurrency(toCurrency)
      ]);

      if (!from || !to) {
        console.error(`Currency not found: ${fromCurrency} or ${toCurrency}`);
        return null;
      }

      // Convert both currencies to USD first, then to target currency
      const amountInUSD = fromCurrency === 'USD' 
        ? amount 
        : Math.round(amount * 10000 / from.exchangeRate);
      
      const convertedAmount = toCurrency === 'USD'
        ? amountInUSD
        : Math.round(amountInUSD * to.exchangeRate / 10000);

      const exchangeRate = to.exchangeRate / from.exchangeRate;

      return {
        convertedAmount,
        exchangeRate: exchangeRate / 10000 // Convert back from basis points
      };
    } catch (error) {
      console.error('Currency conversion failed:', error);
      return null;
    }
  }

  /**
   * Format amount with currency symbol
   */
  static async formatCurrency(amount: number, currencyCode: string): Promise<string> {
    const currency = await this.getCurrency(currencyCode);
    
    if (!currency) {
      return `${amount / 100}`;
    }

    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 2,
    }).format(amount / 100);
  }

  /**
   * Get currency symbol
   */
  static async getCurrencySymbol(currencyCode: string): Promise<string> {
    const currency = await this.getCurrency(currencyCode);
    return currency?.symbol || currencyCode;
  }
}