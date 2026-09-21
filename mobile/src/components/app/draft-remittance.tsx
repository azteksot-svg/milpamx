import { createContext, useContext, useState, type ReactNode } from "react";

type Currency = "MXN" | "USD";

type DraftState = {
  contactId: string | null;
  setContactId: (id: string | null) => void;
  amount: number;
  setAmount: (n: number | ((prev: number) => number)) => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  reset: () => void;
};

const Ctx = createContext<DraftState | null>(null);

export function DraftRemittanceProvider({ children }: { children: ReactNode }) {
  const [contactId, setContactId] = useState<string | null>(null);
  const [amount, setAmount] = useState(0);
  const [currency, setCurrency] = useState<Currency>("MXN");

  const reset = () => {
    setContactId(null);
    setAmount(0);
    setCurrency("MXN");
  };

  return (
    <Ctx.Provider
      value={{
        contactId,
        setContactId,
        amount,
        setAmount,
        currency,
        setCurrency,
        reset,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useDraftRemittance() {
  const ctx = useContext(Ctx);
  if (!ctx) {
    throw new Error(
      "useDraftRemittance must be used within DraftRemittanceProvider",
    );
  }
  return ctx;
}
