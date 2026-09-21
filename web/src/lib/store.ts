import { createJSONStorage } from "zustand/middleware";
import { createAppStore } from "@shared/lib/store";

export type { AppState } from "@shared/lib/store";

// Guard for SSR — server has no localStorage. Zustand's createJSONStorage
// tolerates a null return by skipping persist until client hydrates.
const storage = createJSONStorage(() =>
  typeof window !== "undefined" ? window.localStorage : (null as unknown as Storage),
);

export const useAppStore = createAppStore(storage);
