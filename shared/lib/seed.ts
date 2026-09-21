import type { CetesTenor } from "./cetes";

export type Contact = {
  id: string;
  name: string;
  city: string;
  initials: string;
  tint: "action" | "accent" | "primary";
};

export type Movement = {
  id: string;
  type: "remittance_sent" | "remittance_received" | "cetes_buy" | "cetes_interest";
  amount: number; // signed: negative = outflow
  currency: "MXN" | "USD";
  counterparty: string;
  timestamp: number;
};

export type CetesPosition = {
  id: string;
  principal: number;
  tenor: CetesTenor;
  purchasedAt: number;
  maturityAt: number;
  estimatedYield: number;
};

const now = () => Date.now();
const daysAgo = (n: number) => now() - n * 24 * 60 * 60 * 1000;

export const SEED = {
  user: {
    name: "Ana Martínez",
    initials: "AM",
    city: "Guadalajara, JAL",
  },
  balance: { mxn: 12480.5, usd: 0 },
  contacts: [
    { id: "c1", name: "Mamá",    city: "Guadalajara, JAL", initials: "MG", tint: "action"  },
    { id: "c2", name: "Hermana", city: "Ciudad de México", initials: "HG", tint: "accent"  },
    { id: "c3", name: "Primo",   city: "Monterrey, NL",    initials: "PG", tint: "primary" },
  ] satisfies Contact[],
  movements: [
    { id: "m1", type: "remittance_received", amount:  4200, currency: "MXN", counterparty: "Carlos",    timestamp: daysAgo(1) },
    { id: "m2", type: "cetes_buy",           amount: -1000, currency: "MXN", counterparty: "CETES 91d", timestamp: daysAgo(3) },
    { id: "m3", type: "cetes_interest",      amount:    12, currency: "MXN", counterparty: "CETES 91d", timestamp: daysAgo(1) },
  ] satisfies Movement[],
  cetesPositions: [] as CetesPosition[],
  fxRate: 17.85,
  lastReceivedAt: undefined as number | undefined,
  waitlist: {} as { invertir?: string; tu?: string },
  hasSession: false as boolean,
};
