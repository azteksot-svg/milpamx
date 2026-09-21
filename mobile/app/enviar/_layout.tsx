import { Stack } from "expo-router";
import { DraftRemittanceProvider } from "@/components/app/draft-remittance";

export default function EnviarLayout() {
  return (
    <DraftRemittanceProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </DraftRemittanceProvider>
  );
}
