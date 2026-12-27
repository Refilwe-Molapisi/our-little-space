import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export type AppTab = {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: string;
};

export const appTabs = [
  { name: "index", title: "Home", sf: { default: "house", selected: "house.fill" }, md: "home", web: "home" },
  {
    name: "chat",
    title: "Chat",
    sf: { default: "bubble.left.and.bubble.right", selected: "bubble.left.and.bubble.right.fill" },
    md: "chat_bubble",
    web: "chat_bubble",
  },
  {
    name: "memories",
    title: "Memories",
    sf: { default: "books.vertical", selected: "books.vertical.fill" },
    md: "collections_bookmark",
    web: "collections_bookmark",
  },
  {
    name: "media",
    title: "Media",
    sf: { default: "photo.on.rectangle", selected: "photo.on.rectangle.angled" },
    md: "photo_library",
    web: "photo_library",
  },
  {
    name: "search",
    title: "Search",
    sf: { default: "magnifyingglass", selected: "magnifyingglass" },
    md: "search",
    web: "search",
  },
  {
    name: "profile",
    title: "Profile",
    sf: { default: "person.crop.circle", selected: "person.crop.circle.fill" },
    md: "person",
    web: "person",
  },
] satisfies AppTab[];

export const tabAccent = "#8B5268";
export const tabAccentTint = "#F4E4EA";