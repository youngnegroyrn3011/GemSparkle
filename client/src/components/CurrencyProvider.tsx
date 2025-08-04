import { ReactNode } from 'react';
import { useCurrencyState } from '@/hooks/useCurrency';

interface CurrencyProviderProps {
  children: ReactNode;
}

export function CurrencyProvider({ children }: CurrencyProviderProps) {
  const currencyState = useCurrencyState();

  return (
    <currencyState.CurrencyContext.Provider value={currencyState}>
      {children}
    </currencyState.CurrencyContext.Provider>
  );
}