import { useState } from 'react';
import { useCurrency, currencies } from '@/hooks/useCurrency';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check, ChevronDown } from 'lucide-react';

export function CurrencySelector() {
  const { selectedCurrency, setSelectedCurrency, isLoading } = useCurrency();
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-auto justify-between bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm"
          disabled={isLoading}
        >
          <div className="flex items-center gap-2">
            <span className="text-lg">{selectedCurrency.flag}</span>
            <span className="font-semibold">{selectedCurrency.code}</span>
          </div>
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-0 bg-white border border-gray-200 shadow-lg">
        <div className="max-h-80 overflow-y-auto">
          {currencies.map((currency) => (
            <div
              key={currency.code}
              className={`flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors ${
                selectedCurrency.code === currency.code ? 'bg-gold/10' : ''
              }`}
              onClick={() => {
                setSelectedCurrency(currency);
                setOpen(false);
              }}
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">{currency.flag}</span>
                <div>
                  <div className="font-semibold text-brown">{currency.code}</div>
                  <div className="text-sm text-brown/60">{currency.name}</div>
                </div>
              </div>
              {selectedCurrency.code === currency.code && (
                <Check className="h-4 w-4 text-gold" />
              )}
            </div>
          ))}
        </div>
        {isLoading && (
          <div className="p-4 border-t text-center text-sm text-brown/60">
            <i className="fas fa-spinner fa-spin mr-2"></i>
            Updating exchange rates...
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}