import { SymbolView } from "expo-symbols";
import { Tabs } from "expo-router/js-tabs";

import { FloatingTabBar } from "@/components/floating-tab-bar";
import { appTabs, tabAccent } from "@/lib/tabs";

export default function WebTabLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false, tabBarActiveTintColor: tabAccent, tabBarHideOnKeyboard: true }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      {appTabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarBadge: tab.name === "chat" ? 2 : undefined,
            tabBarIcon: ({ color, size }) => (
              <SymbolView name={{ web: tab.web }} tintColor={color} size={size} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}