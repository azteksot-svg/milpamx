import * as Haptics from "expo-haptics";

export const tap = () => Haptics.selectionAsync();
export const decide = () =>
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
export const success = () =>
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
