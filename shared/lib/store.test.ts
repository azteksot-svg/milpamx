import { beforeEach, describe, it, expect } from "vitest";
import type { PersistStorage } from "zustand/middleware";
import { createAppStore } from "./store";

// In-memory storage that satisfies zustand's PersistStorage interface.
function createMemoryStorage(): PersistStorage<unknown> {
  const map = new Map<string, string>();
  return {
    getItem: (name) => {
      const v = map.get(name);
      return v ? JSON.parse(v) : null;
    },
    setItem: (name, value) => {
      map.set(name, JSON.stringify(value));
    },
    removeItem: (name) => {
      map.delete(name);
    },
  };
}

function makeStore() {
  return createAppStore(createMemoryStorage());
}

describe("createAppStore", () => {
  let useAppStore: ReturnType<typeof makeStore>;
  beforeEach(() => {
    useAppStore = makeStore();
  });

  it("seeds with Ana Martínez, $12,480.50 MXN, hasSession false", () => {
    const s = useAppStore.getState();
    expect(s.user.name).toBe("Ana Martínez");
    expect(s.balance.mxn).toBeCloseTo(12480.5, 2);
    expect(s.hasSession).toBe(false);
  });

  it("sendRemittance subtracts amount+fee and prepends movement", () => {
    const before = useAppStore.getState();
    const startBalance = before.balance.mxn;
    const startCount = before.movements.length;

    const mv = useAppStore.getState().sendRemittance({
      contactId: "c1",
      amountMXN: 500,
      feeMXN: 17.67,
    });

    const after = useAppStore.getState();
    expect(after.balance.mxn).toBeCloseTo(startBalance - 500 - 17.67, 2);
    expect(after.movements.length).toBe(startCount + 1);
    expect(after.movements[0].id).toBe(mv.id);
    expect(after.movements[0].type).toBe("remittance_sent");
    expect(after.movements[0].amount).toBeLessThan(0);
  });

  it("receiveRemittance adds 4200 MXN by default and sets lastReceivedAt", () => {
    const before = useAppStore.getState();
    const mv = useAppStore.getState().receiveRemittance();
    const after = useAppStore.getState();
    expect(after.balance.mxn).toBeCloseTo(before.balance.mxn + 4200, 2);
    expect(after.movements[0].id).toBe(mv.id);
    expect(after.movements[0].type).toBe("remittance_received");
    expect(after.lastReceivedAt).toBeTypeOf("number");
  });

  it("buyCetes creates position, subtracts principal, records movement", () => {
    const before = useAppStore.getState();
    const pos = useAppStore.getState().buyCetes(420, 91);
    const after = useAppStore.getState();
    expect(after.balance.mxn).toBeCloseTo(before.balance.mxn - 420, 2);
    expect(after.cetesPositions).toHaveLength(1);
    expect(after.cetesPositions[0].id).toBe(pos.id);
    expect(after.cetesPositions[0].tenor).toBe(91);
    expect(after.movements[0].type).toBe("cetes_buy");
    expect(after.movements[0].counterparty).toBe("CETES 91d");
  });

  it("setSession toggles hasSession", () => {
    expect(useAppStore.getState().hasSession).toBe(false);
    useAppStore.getState().setSession(true);
    expect(useAppStore.getState().hasSession).toBe(true);
    useAppStore.getState().setSession(false);
    expect(useAppStore.getState().hasSession).toBe(false);
  });

  it("reset returns to seed including hasSession=false", () => {
    useAppStore.getState().setSession(true);
    useAppStore.getState().sendRemittance({ contactId: "c1", amountMXN: 100, feeMXN: 0 });
    useAppStore.getState().buyCetes(200, 91);
    useAppStore.getState().reset();

    const s = useAppStore.getState();
    expect(s.balance.mxn).toBeCloseTo(12480.5, 2);
    expect(s.cetesPositions).toHaveLength(0);
    expect(s.movements.length).toBe(3);
    expect(s.hasSession).toBe(false);
  });
});
