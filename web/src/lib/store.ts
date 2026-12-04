import { createJSONStorage, type StateStorage } from "zustand/middleware";
import { createAppStore } from "@shared/lib/store";

export type { AppState } from "@shared/lib/store";

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

const storage = createJSONStorage(() =>
  typeof window !== "undefined" ? window.localStorage : noopStorage,
)!;

export const useAppStore = createAppStore(storage);