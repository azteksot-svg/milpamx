import AsyncStorage from "@react-native-async-storage/async-storage";
import { createJSONStorage } from "zustand/middleware";
import { createAppStore } from "@shared/lib/store";

export type { AppState } from "@shared/lib/store";

const storage = createJSONStorage(() => AsyncStorage);

export const useAppStore = createAppStore(storage);
