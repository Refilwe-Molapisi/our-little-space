import { NativeTabs } from "expo-router/native-tabs";

import { appTabs, tabAccent, tabAccentTint } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function TabLayout() {
  const colors = useThemeColors();

  return (
    <NativeTabs
      tintColor={tabAccent}
      indicatorColor={tabAccentTint}
      labelVisibilityMode="labeled"
      backgroundColor={colors.background}
      badgeBackgroundColor={colors.primary}
      badgeTextColor={colors.primaryForeground}
    >
      {appTabs.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Icon sf={tab.sf} md={tab.md} />
          <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
          {tab.name === "chat" ? <NativeTabs.Trigger.Badge>2</NativeTabs.Trigger.Badge> : null}
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}