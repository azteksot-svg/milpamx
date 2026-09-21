import { create, type StoreApi, type UseBoundStore } from "zustand";
import { persist, type PersistStorage } from "zustand/middleware";
import {
  SEED,
  type Contact,
  type Movement,
  type CetesPosition,
} from "./seed";
import { estimateCetesGrowth, CETES_ANNUAL_RATE, type CetesTenor } from "./cetes";

type SendInput = { contactId: string; amountMXN: number; feeMXN: number };

export type AppState = {
  user: typeof SEED.user;
  balance: { mxn: number; usd: number };
  contacts: Contact[];
  movements: Movement[];
  cetesPositions: CetesPosition[];
  fxRate: number;
  lastReceivedAt?: number;
  waitlist: { invertir?: string; tu?: string };
  hasSession: boolean;

  sendRemittance: (input: SendInput) => Movement;
  receiveRemittance: (amount?: number) => Movement;
  buyCetes: (amount: number, tenor: CetesTenor) => CetesPosition;
  addToWaitlist: (surface: "invertir" | "tu", email: string) => void;
  setSession: (v: boolean) => void;
  reset: () => void;
};

const uid = () => Math.random().toString(36).slice(2, 10);

export function createAppStore(
  storage: PersistStorage<unknown>,
): UseBoundStore<StoreApi<AppState>> {
  return create<AppState>()(
    persist(
      (set, get) => ({
        ...SEED,

        sendRemittance: ({ contactId, amountMXN, feeMXN }) => {
          const contact = get().contacts.find((c) => c.id === contactId);
          const mv: Movement = {
            id: uid(),
            type: "remittance_sent",
            amount: -(amountMXN + feeMXN),
            currency: "MXN",
            counterparty: contact?.name ?? "Destinatario",
            timestamp: Date.now(),
          };
          set((s) => ({
            balance: { ...s.balance, mxn: s.balance.mxn - amountMXN - feeMXN },
            movements: [mv, ...s.movements],
          }));
          return mv;
        },

        receiveRemittance: (amount = 4200) => {
          const now = Date.now();
          const mv: Movement = {
            id: uid(),
            type: "remittance_received",
            amount,
            currency: "MXN",
            counterparty: "Carlos",
            timestamp: now,
          };
          set((s) => ({
            balance: { ...s.balance, mxn: s.balance.mxn + amount },
            movements: [mv, ...s.movements],
            lastReceivedAt: now,
          }));
          return mv;
        },

        buyCetes: (amount, tenor) => {
          const purchasedAt = Date.now();
          const maturityAt = purchasedAt + tenor * 24 * 60 * 60 * 1000;
          const { gain } = estimateCetesGrowth(amount, tenor, CETES_ANNUAL_RATE);
          const pos: CetesPosition = {
            id: uid(),
            principal: amount,
            tenor,
            purchasedAt,
            maturityAt,
            estimatedYield: gain,
          };
          const mv: Movement = {
            id: uid(),
            type: "cetes_buy",
            amount: -amount,
            currency: "MXN",
            counterparty: `CETES ${tenor}d`,
            timestamp: purchasedAt,
          };
          set((s) => ({
            balance: { ...s.balance, mxn: s.balance.mxn - amount },
            cetesPositions: [pos, ...s.cetesPositions],
            movements: [mv, ...s.movements],
          }));
          return pos;
        },

        addToWaitlist: (surface, email) => {
          set((s) => ({ waitlist: { ...s.waitlist, [surface]: email } }));
        },

        setSession: (v) => {
          set(() => ({ hasSession: v }));
        },

        reset: () => {
          set(() => ({ ...SEED }));
        },
      }),
      {
        name: "cofre:app:v1",
        storage: storage as PersistStorage<AppState>,
      },
    ),
  );
}
