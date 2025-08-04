import { ReactNode } from 'react';
import { useCurrencyState, CurrencyContext } from '@/hooks/useCurrency';

interface CurrencyProviderProps {
  children: ReactNode;
}

export function CurrencyProvider({ children }: CurrencyProviderProps) {
  const currencyState = useCurrencyState();

  return (
    <CurrencyContext.Provider value={currencyState}>
      {children}
    </CurrencyContext.Provider>
  );
}