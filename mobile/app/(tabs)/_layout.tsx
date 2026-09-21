import { Tabs } from "expo-router";
import { View, Text } from "react-native";

function TabIcon({ symbol, active }: { symbol: string; active: boolean }) {
  return (
    <View className="items-center justify-center">
      <Text
        className={`text-lg ${active ? "text-primary" : "text-ink-muted"}`}
      >
        {symbol}
      </Text>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#ECE7DE",
        },
        tabBarActiveTintColor: "#1B2A4A",
        tabBarInactiveTintColor: "#6B6F76",
        tabBarLabelStyle: { fontFamily: "Inter_500Medium", fontSize: 10 },
      }}
    >
      <Tabs.Screen
        name="inicio"
        options={{
          title: "Inicio",
          tabBarIcon: ({ focused }) => <TabIcon symbol="◉" active={focused} />,
        }}
      />
      <Tabs.Screen
        name="remesas"
        options={{
          title: "Remesas",
          tabBarIcon: ({ focused }) => <TabIcon symbol="↔" active={focused} />,
        }}
      />
      <Tabs.Screen
        name="ahorro"
        options={{
          title: "Ahorro",
          tabBarIcon: ({ focused }) => <TabIcon symbol="◈" active={focused} />,
        }}
      />
      <Tabs.Screen
        name="invertir"
        options={{
          title: "Invertir",
          tabBarIcon: ({ focused }) => <TabIcon symbol="▲" active={focused} />,
        }}
      />
      <Tabs.Screen
        name="tu"
        options={{
          title: "Tú",
          tabBarIcon: ({ focused }) => <TabIcon symbol="☺" active={focused} />,
        }}
      />
    </Tabs>
  );
}
