import { beforeEach, describe, it, expect } from "vitest";
import { useAppStore } from "./store";

const getState = () => useAppStore.getState();
const resetStore = () => getState().reset();

describe("useAppStore", () => {
  beforeEach(() => {
    resetStore();
  });

  it("seeds with Ana Martínez and $12,480.50 MXN", () => {
    const s = getState();
    expect(s.user.name).toBe("Ana Martínez");
    expect(s.balance.mxn).toBeCloseTo(12480.5, 2);
  });

  it("sendRemittance subtracts total from balance and prepends a movement", () => {
    const before = getState();
    const beforeBalance = before.balance.mxn;
    const beforeCount = before.movements.length;

    const mv = getState().sendRemittance({
      contactId: "c1",
      amountMXN: 500,
      feeMXN: 0.99 * 17.85, // fee in MXN
    });

    const after = getState();
    expect(after.balance.mxn).toBeCloseTo(beforeBalance - 500 - 0.99 * 17.85, 2);
    expect(after.movements.length).toBe(beforeCount + 1);
    expect(after.movements[0].id).toBe(mv.id);
    expect(after.movements[0].type).toBe("remittance_sent");
    expect(after.movements[0].amount).toBeLessThan(0);
  });

  it("receiveRemittance adds default 4200 MXN and sets lastReceivedAt", () => {
    const before = getState();
    const mv = getState().receiveRemittance();
    const after = getState();
    expect(after.balance.mxn).toBeCloseTo(before.balance.mxn + 4200, 2);
    expect(after.movements[0].id).toBe(mv.id);
    expect(after.movements[0].type).toBe("remittance_received");
    expect(after.lastReceivedAt).toBeTypeOf("number");
  });

  it("buyCetes creates a position, subtracts principal, records movement", () => {
    const before = getState();
    const pos = getState().buyCetes(420, 91);
    const after = getState();
    expect(after.balance.mxn).toBeCloseTo(before.balance.mxn - 420, 2);
    expect(after.cetesPositions).toHaveLength(1);
    expect(after.cetesPositions[0].id).toBe(pos.id);
    expect(after.cetesPositions[0].tenor).toBe(91);
    expect(after.movements[0].type).toBe("cetes_buy");
    expect(after.movements[0].counterparty).toBe("CETES 91d");
  });

  it("reset returns state to seed", () => {
    getState().sendRemittance({ contactId: "c1", amountMXN: 100, feeMXN: 0 });
    getState().buyCetes(200, 91);
    getState().reset();
    const s = getState();
    expect(s.balance.mxn).toBeCloseTo(12480.5, 2);
    expect(s.cetesPositions).toHaveLength(0);
    expect(s.movements.length).toBe(3); // seed length
  });
});
