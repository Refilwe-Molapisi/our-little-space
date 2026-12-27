import { Image as ExpoImage, type ImageSource } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useMemo, useRef, useState } from "react";
import {
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { Toggle } from "@/components/native/Toggle";
import { useToast } from "@/components/ui/Toast";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

type SymbolName = Parameters<typeof symbolProps>[0];
type Photo = {
  id: string;
  title: string;
  date: string;
  by: string;
  image: ImageSource;
  kind: "Photo" | "Video";
};
type Album = {
  id: string;
  title: string;
  description: string;
  by: string;
  count: number;
  cover: ImageSource;
};
type ChatMessage = {
  id: string;
  sender: "Sandy" | "Thato" | "You";
  time: string;
  text: string;
  replyText?: string;
  replyBy?: string;
  reacted?: boolean;
  edited?: boolean;
  seen?: string;
};

const photos: Photo[] = [
  {
    id: "morning-table",
    title: "A slow morning",
    date: "Today · 9:14 AM",
    by: "Sandy",
    image: require("../assets/memory-table.png"),
    kind: "Photo",
  },
  {
    id: "window-flowers",
    title: "Window light",
    date: "Yesterday · 4:32 PM",
    by: "Thato",
    image: require("../assets/memory-flowers.png"),
    kind: "Photo",
  },
  {
    id: "shoreline",
    title: "Sea air",
    date: "Sunday · 6:08 PM",
    by: "You",
    image: require("../assets/memory-shore.png"),
    kind: "Photo",
  },
  {
    id: "shore-film",
    title: "The last light",
    date: "Sunday · 6:16 PM",
    by: "Sandy",
    image: require("../assets/memory-shore.png"),
    kind: "Video",
  },
];

const startingAlbums: Album[] = [
  {
    id: "slow-mornings",
    title: "Slow mornings",
    description: "Coffee, sunlight, and nowhere to be.",
    by: "Sandy",
    count: 6,
    cover: require("../assets/memory-table.png"),
  },
  {
    id: "little-trips",
    title: "Little trips",
    description: "A few places we still talk about.",
    by: "Thato",
    count: 12,
    cover: require("../assets/memory-shore.png"),
  },
  {
    id: "soft-corners",
    title: "Soft corners",
    description: "Small things worth keeping.",
    by: "You",
    count: 4,
    cover: require("../assets/memory-flowers.png"),
  },
];

const startingMessages: ChatMessage[] = [
  { id: "message-1", sender: "Sandy", time: "9:14 AM", text: "The little café had the prettiest morning light." },
  { id: "message-2", sender: "Thato", time: "9:17 AM", text: "I saved the flower photo for our album." },
  {
    id: "message-3",
    sender: "You",
    time: "9:22 AM",
    text: "That one feels like a deep breath.",
    replyText: "The little café had the prettiest morning light.",
    replyBy: "Sandy",
    reacted: true,
    seen: "Seen by Sandy and Thato",
  },
];

const members = [
  { name: "You", initials: "Y", shade: "primary" as const },
  { name: "Sandy", initials: "S", shade: "secondary" as const },
  { name: "Thato", initials: "T", shade: "muted" as const },
];

function AppSymbol({ name, size = 20, color }: { name: SymbolName; size?: number; color?: string }) {
  const theme = useThemeColors();
  return <SymbolView {...symbolProps(name)} size={size} tintColor={color ?? theme.foreground} />;
}

function SampleNote() {
  return (
    <View className="self-start rounded-full bg-secondary px-3 py-1.5">
      <Text className="text-[12px] font-medium text-secondary-foreground">Example content</Text>
    </View>
  );
}

function PageScroll({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const tabClearance = useTabBarClearance();
  const top = Platform.OS === "ios" ? 8 : insets.top + 16;
  return (
    <View className="flex-1 bg-background">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: top, paddingBottom: Math.max(28, tabClearance + 20) }}
      >
        <View className="mx-auto w-full max-w-[640px]">{children}</View>
      </ScrollView>
    </View>
  );
}

function SampleHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View className="mb-5">
      <Text className="text-[30px] font-semibold leading-[36px] tracking-[-0.5px] text-foreground">{title}</Text>
      {subtitle ? <Text className="mt-1 text-[15px] leading-[21px] text-muted-foreground">{subtitle}</Text> : null}
      <View className="mt-3">
        <SampleNote />
      </View>
    </View>
  );
}

function CircleAction({
  label,
  symbol,
  onPress,
}: {
  label: string;
  symbol: SymbolName;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-card active:bg-secondary"
    >
      <AppSymbol name={symbol} size={20} />
    </Pressable>
  );
}

function SectionHeading({ title, action, onPress }: { title: string; action?: string; onPress?: () => void }) {
  return (
    <View className="mb-3 mt-8 flex-row items-center justify-between gap-3">
      <Text className="flex-1 text-[19px] font-semibold leading-[25px] text-foreground">{title}</Text>
      {action && onPress ? (
        <Pressable
          accessibilityRole="button"
          onPress={onPress}
          className="min-h-[44px] min-w-[44px] flex-row items-center justify-center gap-1 rounded-full px-2 active:bg-secondary"
        >
          <Text className="text-[14px] font-semibold text-primary">{action}</Text>
          <AppSymbol name="chevron.right" size={14} color={useThemeColors().primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

function PersonAvatar({ name, initials, size = 48, shade = "secondary" }: {
  name: string;
  initials: string;
  size?: number;
  shade?: "primary" | "secondary" | "muted";
}) {
  const colors = useThemeColors();
  const background = shade === "primary" ? colors.primary : shade === "muted" ? colors.muted : colors.secondary;
  const foreground = shade === "primary" ? colors.primaryForeground : colors.foreground;
  return (
    <View
      accessible
      accessibilityLabel={`${name}'s profile`}
      className="items-center justify-center rounded-full"
      style={{ width: size, height: size, backgroundColor: background }}
    >
      <Text className="font-semibold" style={{ color: foreground, fontSize: Math.max(14, size * 0.32) }}>
        {initials}
      </Text>
    </View>
  );
}

function MembersRow() {
  return (
    <View className="mt-6 flex-row items-center gap-3 rounded-card bg-card px-4 py-3">
      <View className="flex-row">
        {members.map((member, index) => (
          <View key={member.name} className={index === 0 ? "" : "-ml-2"}>
            <PersonAvatar {...member} size={42} />
          </View>
        ))}
      </View>
      <View className="flex-1">
        <Text className="text-[15px] font-semibold text-foreground">Just us three</Text>
        <Text className="mt-0.5 text-[13px] text-muted-foreground">You, Sandy, and Thato</Text>
      </View>
      <AppSymbol name="heart.fill" size={18} color={useThemeColors().primary} />
    </View>
  );
}

function PhotoTile({ photo, onPress }: { photo: Photo; onPress: (photo: Photo) => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${photo.title}, shared by ${photo.by}`}
      onPress={() => onPress(photo)}
      className="min-w-0 flex-1 active:opacity-80"
    >
      <View className="overflow-hidden rounded-card bg-card">
        <View className="relative">
          <ExpoImage source={photo.image} contentFit="cover" transition={200} className="h-[140px] w-full" />
          {photo.kind === "Video" ? (
            <View className="absolute inset-0 items-center justify-center">
              <View className="h-11 w-11 items-center justify-center rounded-full bg-background/90">
                <AppSymbol name="play.fill" size={20} color={useThemeColors().foreground} />
              </View>
            </View>
          ) : null}
        </View>
        <View className="px-3 pb-3 pt-2.5">
          <Text className="text-[14px] font-semibold text-foreground">{photo.title}</Text>
          <Text className="mt-0.5 text-[12px] text-muted-foreground">{photo.by} · {photo.date.split(" · ")[0]}</Text>
        </View>
      </View>
    </Pressable>
  );
}

function AlbumCard({ album, onPress }: { album: Album; onPress: (album: Album) => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${album.title}, ${album.count} memories`}
      onPress={() => onPress(album)}
      className="mb-4 flex-row items-center gap-3 rounded-card bg-card p-3 active:bg-secondary"
    >
      <ExpoImage source={album.cover} contentFit="cover" transition={200} className="h-[76px] w-[76px] rounded-control" />
      <View className="flex-1">
        <Text className="text-[16px] font-semibold text-foreground">{album.title}</Text>
        <Text className="mt-1 text-[13px] leading-[18px] text-muted-foreground" numberOfLines={2}>{album.description}</Text>
        <Text className="mt-1.5 text-[12px] font-medium text-primary">{album.count} memories · by {album.by}</Text>
      </View>
      <AppSymbol name="chevron.right" size={18} color={useThemeColors().mutedForeground} />
    </Pressable>
  );
}

function Pill({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={`min-h-[44px] items-center justify-center rounded-full px-4 ${selected ? "bg-primary" : "bg-secondary"} active:opacity-80`}
    >
      <Text className={`text-[14px] font-semibold ${selected ? "text-primary-foreground" : "text-secondary-foreground"}`}>
        {label}
      </Text>
    </Pressable>
  );
}

function InlineNotice({ children }: { children: string }) {
  return (
    <View className="mt-4 rounded-control bg-muted px-4 py-3">
      <Text className="text-[13px] leading-[19px] text-muted-foreground">{children}</Text>
    </View>
  );
}

export function HomeScreen() {
  const toast = useToast();
  return (
    <PageScroll>
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="text-[18px] font-semibold tracking-[-0.2px] text-primary">Our Little Space ♡</Text>
          <Text className="mt-2 text-[14px] leading-[20px] text-muted-foreground">
            A little corner of the internet, just for us.
          </Text>
        </View>
        <CircleAction label="Open profile" symbol="person.crop.circle" onPress={() => router.navigate("/profile")} />
      </View>

      <View className="mt-7 flex-row items-end justify-between gap-3">
        <View className="flex-1">
          <Text className="text-[28px] font-semibold leading-[34px] tracking-[-0.5px] text-foreground">A little hello</Text>
          <Text className="mt-1 text-[15px] text-muted-foreground">Your space is feeling lovely today.</Text>
        </View>
        <SampleNote />
      </View>

      <MembersRow />

      <SectionHeading title="The conversation" action="Open chat" onPress={() => router.navigate("/chat")} />
      <Pressable
        accessibilityRole="button"
        onPress={() => router.navigate("/chat")}
        className="rounded-card bg-secondary p-4 active:opacity-80"
      >
        <View className="flex-row items-center gap-3">
          <PersonAvatar name="Sandy" initials="S" size={42} shade="primary" />
          <View className="flex-1">
            <View className="flex-row items-center justify-between gap-2">
              <Text className="flex-1 text-[15px] font-semibold text-foreground">Sandy</Text>
              <Text className="text-[12px] text-muted-foreground">9:14 AM</Text>
            </View>
            <Text className="mt-1 text-[14px] leading-[20px] text-muted-foreground" numberOfLines={2}>
              The little café had the prettiest morning light.
            </Text>
          </View>
        </View>
        <View className="mt-3 flex-row items-center justify-between">
          <Text className="text-[12px] font-medium text-primary">2 new messages</Text>
          <AppSymbol name="chevron.right" size={17} color={useThemeColors().primary} />
        </View>
      </Pressable>

      <SectionHeading title="Latest memories" action="See all" onPress={() => router.navigate("/media")} />
      <View className="flex-row gap-3">
        <PhotoTile photo={photos[0]} onPress={() => router.navigate("/media")} />
        <PhotoTile photo={photos[1]} onPress={() => router.navigate("/media")} />
      </View>

      <SectionHeading title="Recently in albums" action="Browse" onPress={() => router.navigate("/memories")} />
      <AlbumCard album={startingAlbums[1]} onPress={() => router.navigate("/memories")} />

      <Pressable
        accessibilityRole="button"
        onPress={() => toast.show({ message: "Video playback connects with private storage." })}
        className="mb-2 flex-row items-center gap-3 rounded-card bg-card p-3 active:bg-secondary"
      >
        <View className="relative">
          <ExpoImage source={photos[3].image} contentFit="cover" className="h-[68px] w-[82px] rounded-control" />
          <View className="absolute inset-0 items-center justify-center">
            <AppSymbol name="play.fill" size={22} color="#FFFFFF" />
          </View>
        </View>
        <View className="flex-1">
          <Text className="text-[15px] font-semibold text-foreground">A little video from the shore</Text>
          <Text className="mt-1 text-[13px] text-muted-foreground">Shared by Sandy · 0:18</Text>
        </View>
      </Pressable>
    </PageScroll>
  );
}

function MessageBubble({
  message,
  onReply,
  onReact,
}: {
  message: ChatMessage;
  onReply: (message: ChatMessage) => void;
  onReact: (id: string) => void;
}) {
  const own = message.sender === "You";
  const colors = useThemeColors();
  return (
    <View className={`mb-4 ${own ? "items-end" : "items-start"}`}>
      {!own ? (
        <View className="mb-1.5 flex-row items-center gap-2 px-1">
          <Text className="text-[13px] font-semibold text-foreground">{message.sender}</Text>
          <Text className="text-[12px] text-muted-foreground">{message.time}</Text>
        </View>
      ) : null}
      <View className={`max-w-[86%] rounded-card px-4 py-3 ${own ? "bg-primary" : "bg-card"}`}>
        {message.replyText ? (
          <View className={`mb-2 rounded-control border-l-2 px-2.5 py-1.5 ${own ? "border-primary-foreground/50 bg-primary-foreground/10" : "border-primary bg-secondary"}`}>
            <Text className={`text-[12px] font-semibold ${own ? "text-primary-foreground" : "text-primary"}`}>Replying to {message.replyBy}</Text>
            <Text className={`mt-0.5 text-[12px] ${own ? "text-primary-foreground/80" : "text-muted-foreground"}`} numberOfLines={1}>{message.replyText}</Text>
          </View>
        ) : null}
        <Text className={`text-[15px] leading-[22px] ${own ? "text-primary-foreground" : "text-foreground"}`}>
          {message.text}
        </Text>
        {message.edited ? (
          <Text className={`mt-1 text-[11px] ${own ? "text-primary-foreground/75" : "text-muted-foreground"}`}>Edited</Text>
        ) : null}
      </View>
      <View className={`mt-1 flex-row items-center gap-2 ${own ? "justify-end" : "justify-start"}`}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={message.reacted ? "Remove heart reaction" : "React with a heart"}
          onPress={() => onReact(message.id)}
          className="min-h-[44px] min-w-[44px] flex-row items-center justify-center gap-1 rounded-full px-2 active:bg-secondary"
        >
          <AppSymbol name={message.reacted ? "heart.fill" : "heart"} size={16} color={message.reacted ? colors.primary : colors.mutedForeground} />
          {message.reacted ? <Text className="text-[12px] text-muted-foreground">2</Text> : null}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Reply to ${message.sender}`}
          onPress={() => onReply(message)}
          className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-2 active:bg-secondary"
        >
          <Text className="text-[12px] font-medium text-muted-foreground">Reply</Text>
        </Pressable>
        {own && message.seen ? <Text className="text-[11px] text-muted-foreground">{message.seen}</Text> : null}
      </View>
    </View>
  );
}

export function ChatScreen() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const tabClearance = useTabBarClearance();
  const toast = useToast();
  const [messages, setMessages] = useState(startingMessages);
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const sending = useRef(false);
  const bottomRoom = Platform.OS === "web" ? tabClearance + 12 : insets.bottom + 76;
  const orderedMessages = useMemo(() => [...messages].reverse(), [messages]);

  const send = () => {
    const text = draft.trim();
    if (!text || sending.current) return;
    sending.current = true;
    const next: ChatMessage = {
      id: `${Date.now()}`,
      sender: "You",
      time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
      text,
      replyText: replyTo?.text,
      replyBy: replyTo?.sender,
    };
    setMessages((current) => [...current, next]);
    setDraft("");
    setReplyTo(null);
    Keyboard.dismiss();
    toast.show({ message: "Added in this screen only" });
    Promise.resolve().then(() => {
      sending.current = false;
    });
  };

  const toggleReaction = (id: string) => {
    setMessages((current) => current.map((message) => message.id === id ? { ...message, reacted: !message.reacted } : message));
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View className="flex-1 bg-background">
        <View className="px-5 pb-3 pt-4">
          <View className="mx-auto w-full max-w-[640px]">
            <View className="flex-row items-start justify-between gap-3">
              <View className="flex-1">
                <Text className="text-[29px] font-semibold leading-[35px] tracking-[-0.5px] text-foreground">Our chat</Text>
                <Text className="mt-1 text-[14px] text-muted-foreground">Just us three · Example content</Text>
              </View>
              <CircleAction label="Chat options" symbol="ellipsis.circle" onPress={() => toast.show({ message: "Chat options connect after accounts are set up." })} />
            </View>
            <View className="mt-4 flex-row items-center gap-2">
              <PersonAvatar name="You" initials="Y" size={28} shade="primary" />
              <PersonAvatar name="Sandy" initials="S" size={28} shade="secondary" />
              <PersonAvatar name="Thato" initials="T" size={28} shade="muted" />
              <Text className="ml-1 flex-1 text-[12px] text-muted-foreground">A private little circle</Text>
            </View>
          </View>
        </View>
        <View className="mx-5 mb-2 items-center">
          <Text className="rounded-full bg-muted px-3 py-1.5 text-[12px] font-medium text-muted-foreground">Today</Text>
        </View>
        <FlatList
          inverted
          data={orderedMessages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <MessageBubble message={item} onReply={setReplyTo} onReact={toggleReaction} />}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 }}
          className="mx-auto w-full max-w-[680px]"
        />
        <View style={{ paddingBottom: bottomRoom }} className="border-t border-border bg-background px-4 pt-3">
          <View className="mx-auto w-full max-w-[640px]">
            {replyTo ? (
              <View className="mb-2 flex-row items-center rounded-control bg-secondary px-3 py-2">
                <View className="flex-1">
                  <Text className="text-[12px] font-semibold text-primary">Replying to {replyTo.sender}</Text>
                  <Text className="mt-0.5 text-[12px] text-muted-foreground" numberOfLines={1}>{replyTo.text}</Text>
                </View>
                <CircleAction label="Cancel reply" symbol="xmark" onPress={() => setReplyTo(null)} />
              </View>
            ) : null}
            {showEmoji ? (
              <View className="mb-2 flex-row justify-around rounded-control bg-card px-2">
                {["🌸", "♡", "✨", "😊"].map((emoji) => (
                  <Pressable
                    key={emoji}
                    accessibilityRole="button"
                    accessibilityLabel={`Add ${emoji}`}
                    onPress={() => setDraft((value) => `${value}${emoji}`)}
                    className="min-h-[44px] min-w-[44px] items-center justify-center"
                  >
                    <Text className="text-[20px]">{emoji}</Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
            <View className="flex-row items-end gap-2">
              <CircleAction label="Add a photo or video" symbol="plus" onPress={() => toast.show({ message: "Photo and video uploads connect with private storage." })} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open emoji picker"
                onPress={() => setShowEmoji((value) => !value)}
                className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full active:bg-secondary"
              >
                <AppSymbol name="face.smiling" size={20} color={colors.mutedForeground} />
              </Pressable>
              <TextInput
                accessibilityLabel="Write a message"
                value={draft}
                onChangeText={setDraft}
                placeholder="Write a little message…"
                placeholderTextColor={colors.mutedForeground}
                multiline
                maxLength={1000}
                className="max-h-[112px] min-h-[48px] flex-1 rounded-hero border-hairline border-border bg-card px-4 py-3 text-[15px] leading-[21px] text-foreground"
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Send message"
                disabled={!draft.trim()}
                onPress={send}
                className={`min-h-[48px] min-w-[48px] items-center justify-center rounded-full ${draft.trim() ? "bg-primary active:opacity-80" : "bg-secondary"}`}
              >
                <AppSymbol name="paperplane.fill" size={19} color={draft.trim() ? colors.primaryForeground : colors.mutedForeground} />
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function AlbumDetail({ album, onBack }: { album: Album; onBack: () => void }) {
  const toast = useToast();
  return (
    <>
      <View className="mb-4 flex-row items-center gap-2">
        <CircleAction label="Back to albums" symbol="chevron.left" onPress={onBack} />
        <Text className="flex-1 text-[22px] font-semibold text-foreground">{album.title}</Text>
      </View>
      <ExpoImage source={album.cover} contentFit="cover" transition={200} className="h-[230px] w-full rounded-hero" />
      <Text className="mt-4 text-[15px] leading-[22px] text-muted-foreground">{album.description}</Text>
      <Text className="mt-2 text-[13px] text-muted-foreground">Started by {album.by} · {album.count} memories</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => toast.show({ message: "Adding media will be available with private storage." })}
        className="mt-4 min-h-[48px] flex-row items-center justify-center gap-2 rounded-hero bg-primary px-4 active:opacity-80"
      >
        <AppSymbol name="plus" size={18} color={useThemeColors().primaryForeground} />
        <Text className="text-[15px] font-semibold text-primary-foreground">Add to this album</Text>
      </Pressable>
      <SectionHeading title="Inside this album" />
      <View className="flex-row flex-wrap gap-3">
        {photos.slice(0, 3).map((photo) => (
          <View key={photo.id} className="w-[48%]">
            <PhotoTile photo={photo} onPress={() => toast.show({ message: "Photo viewing opens after media is connected." })} />
          </View>
        ))}
      </View>
    </>
  );
}

export function MemoriesScreen() {
  const toast = useToast();
  const [albums, setAlbums] = useState(startingAlbums);
  const [selectedAlbum, setSelectedAlbum] = useState<Album | null>(null);
  const [category, setCategory] = useState("All memories");
  const [creating, setCreating] = useState(false);
  const [albumName, setAlbumName] = useState("");

  const createAlbum = () => {
    const title = albumName.trim();
    if (!title) return;
    const album: Album = {
      id: `${Date.now()}`,
      title,
      description: "A new little collection.",
      by: "You",
      count: 0,
      cover: require("../assets/memory-flowers.png"),
    };
    setAlbums((current) => [album, ...current]);
    setAlbumName("");
    setCreating(false);
    toast.show({ message: "Album added in this screen only" });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <PageScroll>
        {selectedAlbum ? (
          <AlbumDetail album={selectedAlbum} onBack={() => setSelectedAlbum(null)} />
        ) : (
          <>
            <SampleHeader title="Our memories" subtitle="Little moments, kept close." />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled">
              {["All memories", "Photos", "Videos", "Albums"].map((item) => (
                <Pill key={item} label={item} selected={category === item} onPress={() => setCategory(item)} />
              ))}
            </ScrollView>
            {category === "Albums" || category === "All memories" ? (
              <>
                <SectionHeading title="Shared albums" action={creating ? "Cancel" : "New album"} onPress={() => setCreating((value) => !value)} />
                {creating ? (
                  <View className="mb-4 rounded-card bg-card p-4">
                    <Text className="mb-2 text-[15px] font-semibold text-foreground">Give it a name</Text>
                    <TextInput
                      accessibilityLabel="Album name"
                      value={albumName}
                      onChangeText={setAlbumName}
                      placeholder="A little collection…"
                      placeholderTextColor={useThemeColors().mutedForeground}
                      className="min-h-[48px] rounded-control border-hairline border-border bg-background px-4 text-[15px] text-foreground"
                      returnKeyType="done"
                      onSubmitEditing={createAlbum}
                    />
                    <Pressable onPress={createAlbum} disabled={!albumName.trim()} className="mt-3 min-h-[48px] items-center justify-center rounded-hero bg-primary active:opacity-80">
                      <Text className="text-[15px] font-semibold text-primary-foreground">Create album</Text>
                    </Pressable>
                  </View>
                ) : null}
                {albums.map((album) => <AlbumCard key={album.id} album={album} onPress={setSelectedAlbum} />)}
              </>
            ) : (
              <>
                <SectionHeading title={category === "Photos" ? "Photos" : "Videos"} />
                <View className="flex-row flex-wrap gap-3">
                  {photos.filter((photo) => category === "Photos" ? photo.kind === "Photo" : photo.kind === "Video").map((photo) => (
                    <View key={photo.id} className="w-[48%]">
                      <PhotoTile photo={photo} onPress={() => toast.show({ message: "Media opens after private storage is connected." })} />
                    </View>
                  ))}
                </View>
              </>
            )}
          </>
        )}
      </PageScroll>
    </KeyboardAvoidingView>
  );
}

function PhotoViewer({ photo, onClose }: { photo: Photo; onClose: () => void }) {
  const colors = useThemeColors();
  const toast = useToast();
  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-row items-center gap-3 px-4 py-2">
          <CircleAction label="Close photo" symbol="xmark" onPress={onClose} />
          <View className="flex-1">
            <Text className="text-[16px] font-semibold text-foreground">{photo.title}</Text>
            <Text className="mt-0.5 text-[12px] text-muted-foreground">{photo.by} · {photo.date}</Text>
          </View>
          <CircleAction label="Download photo" symbol="square.and.arrow.down" onPress={() => toast.show({ message: "Downloads unlock when private storage is connected." })} />
        </View>
        <View className="flex-1 items-center justify-center px-3 py-4">
          <ExpoImage source={photo.image} contentFit="contain" transition={200} style={{ width: "100%", height: "100%" }} />
        </View>
        <View className="px-5 pb-5 pt-2">
          <Pressable
            accessibilityRole="button"
            onPress={() => toast.show({ message: "Sharing into chat will be available with private storage." })}
            className="min-h-[50px] flex-row items-center justify-center gap-2 rounded-hero bg-primary active:opacity-80"
          >
            <AppSymbol name="message" size={18} color={colors.primaryForeground} />
            <Text className="text-[15px] font-semibold text-primary-foreground">Share in chat</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

export function MediaScreen() {
  const [filter, setFilter] = useState("All");
  const [activePhoto, setActivePhoto] = useState<Photo | null>(null);
  const visiblePhotos = filter === "All" ? photos : photos.filter((photo) => photo.kind === filter.slice(0, -1));
  return (
    <>
      <PageScroll>
        <SampleHeader title="Shared media" subtitle="Every photo and little clip in one place." />
        <View className="mb-4 flex-row gap-2">
          {["All", "Photos", "Videos"].map((item) => (
            <Pill key={item} label={item} selected={filter === item} onPress={() => setFilter(item)} />
          ))}
        </View>
        <SectionHeading title="December 2026" />
        <View className="flex-row flex-wrap gap-3">
          {visiblePhotos.map((photo) => (
            <View key={photo.id} className="w-[48%]">
              <PhotoTile photo={photo} onPress={setActivePhoto} />
            </View>
          ))}
        </View>
        <InlineNotice>New uploads and downloads will be available after private storage is connected.</InlineNotice>
      </PageScroll>
      {activePhoto ? <PhotoViewer photo={activePhoto} onClose={() => setActivePhoto(null)} /> : null}
    </>
  );
}

export function SearchScreen() {
  const colors = useThemeColors();
  const [query, setQuery] = useState("");
  const [sender, setSender] = useState("Everyone");
  const [dateRange, setDateRange] = useState("Any time");
  const filtered = useMemo(() => startingMessages.filter((message) => {
    const matchesText = !query.trim() || message.text.toLowerCase().includes(query.trim().toLowerCase());
    const matchesSender = sender === "Everyone" || message.sender === sender;
    return matchesText && matchesSender;
  }), [query, sender]);
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <PageScroll>
        <SampleHeader title="Find a message" subtitle="Search the little things you’ve shared." />
        <View className="flex-row items-center gap-2 rounded-hero border-hairline border-border bg-card px-3">
          <AppSymbol name="magnifyingglass" size={19} color={colors.mutedForeground} />
          <TextInput
            accessibilityLabel="Search messages"
            value={query}
            onChangeText={setQuery}
            placeholder="Words or a phrase"
            placeholderTextColor={colors.mutedForeground}
            className="min-h-[50px] flex-1 text-[15px] text-foreground"
            returnKeyType="search"
          />
          {query ? <CircleAction label="Clear search" symbol="xmark" onPress={() => setQuery("")} /> : null}
        </View>
        <SectionHeading title="From" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled">
          {["Everyone", "Sandy", "Thato", "You"].map((person) => (
            <Pill key={person} label={person} selected={sender === person} onPress={() => setSender(person)} />
          ))}
        </ScrollView>
        <SectionHeading title="When" />
        <View className="flex-row gap-2">
          {["Any time", "Past week"].map((period) => (
            <Pill key={period} label={period} selected={dateRange === period} onPress={() => setDateRange(period)} />
          ))}
        </View>
        <SectionHeading title={query ? `${filtered.length} matches` : "Recent messages"} />
        {filtered.length ? filtered.map((message) => (
          <Pressable
            key={message.id}
            accessibilityRole="button"
            onPress={() => router.navigate("/chat")}
            className="mb-3 rounded-card bg-card p-4 active:bg-secondary"
          >
            <View className="flex-row items-center justify-between gap-3">
              <Text className="flex-1 text-[14px] font-semibold text-foreground">{message.sender}</Text>
              <Text className="text-[12px] text-muted-foreground">Today · {message.time}</Text>
            </View>
            <Text className="mt-2 text-[15px] leading-[22px] text-foreground">{message.text}</Text>
            <Text className="mt-2 text-[12px] font-medium text-primary">Open in chat</Text>
          </Pressable>
        )) : (
          <View className="rounded-card bg-card px-4 py-6">
            <Text className="text-[15px] font-semibold text-foreground">Nothing found yet</Text>
            <Text className="mt-1 text-[13px] leading-[19px] text-muted-foreground">Try another word or choose Everyone.</Text>
          </View>
        )}
        <Text className="mt-2 text-[12px] text-muted-foreground">Date range: {dateRange} · Example messages</Text>
      </PageScroll>
    </KeyboardAvoidingView>
  );
}

function SettingAction({
  title,
  detail,
  icon,
  onPress,
}: {
  title: string;
  detail: string;
  icon: SymbolName;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="min-h-[64px] flex-row items-center gap-3 border-b-hairline border-border active:bg-secondary">
      <View className="h-10 w-10 items-center justify-center rounded-full bg-secondary">
        <AppSymbol name={icon} size={19} color={useThemeColors().primary} />
      </View>
      <View className="flex-1 py-3">
        <Text className="text-[15px] font-medium text-foreground">{title}</Text>
        <Text className="mt-0.5 text-[12px] leading-[17px] text-muted-foreground">{detail}</Text>
      </View>
      <AppSymbol name="chevron.right" size={17} color={useThemeColors().mutedForeground} />
    </Pressable>
  );
}

export function ProfileScreen() {
  const colors = useThemeColors();
  const toast = useToast();
  const [displayName, setDisplayName] = useState("You");
  const [nameDraft, setNameDraft] = useState(displayName);
  const [editingName, setEditingName] = useState(false);
  const [messageAlerts, setMessageAlerts] = useState(true);
  const [albumAlerts, setAlbumAlerts] = useState(true);
  const [quietHours, setQuietHours] = useState(false);

  const saveName = () => {
    const next = nameDraft.trim();
    if (!next) return;
    setDisplayName(next);
    setEditingName(false);
    toast.show({ message: "Name changed on this screen only" });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <PageScroll>
        <SampleHeader title="Your profile" subtitle="A few details for your little circle." />
        <View className="mb-7 items-center rounded-card bg-card px-5 py-6">
          <PersonAvatar name={displayName} initials={displayName.slice(0, 1).toUpperCase()} size={84} shade="primary" />
          <Text className="mt-3 text-[20px] font-semibold text-foreground">{displayName}</Text>
          <Text className="mt-1 text-[13px] text-muted-foreground">One of three members</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => toast.show({ message: "Profile photos connect with private storage." })}
            className="mt-3 min-h-[44px] flex-row items-center gap-2 rounded-full bg-secondary px-4 active:opacity-80"
          >
            <AppSymbol name="camera" size={16} color={colors.foreground} />
            <Text className="text-[13px] font-semibold text-secondary-foreground">Change photo</Text>
          </Pressable>
        </View>

        <SectionHeading title="Your details" />
        <View className="rounded-card bg-card px-4">
          {editingName ? (
            <View className="py-3">
              <TextInput
                accessibilityLabel="Display name"
                value={nameDraft}
                onChangeText={setNameDraft}
                placeholder="Display name"
                placeholderTextColor={colors.mutedForeground}
                className="min-h-[48px] rounded-control border-hairline border-border bg-background px-4 text-[15px] text-foreground"
                returnKeyType="done"
                onSubmitEditing={saveName}
              />
              <View className="mt-2 flex-row gap-2">
                <Pressable onPress={() => setEditingName(false)} className="min-h-[44px] flex-1 items-center justify-center rounded-control bg-secondary">
                  <Text className="font-semibold text-secondary-foreground">Cancel</Text>
                </Pressable>
                <Pressable onPress={saveName} disabled={!nameDraft.trim()} className="min-h-[44px] flex-1 items-center justify-center rounded-control bg-primary active:opacity-80">
                  <Text className="font-semibold text-primary-foreground">Save name</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <SettingAction title="Display name" detail={displayName} icon="person" onPress={() => setEditingName(true)} />
          )}
          <SettingAction title="Password" detail="Update your sign-in password" icon="lock" onPress={() => toast.show({ message: "Password changes connect with account setup." })} />
        </View>

        <SectionHeading title="The three of us" />
        <View className="rounded-card bg-card px-4">
          {members.map((member, index) => (
            <View key={member.name} className={`min-h-[62px] flex-row items-center gap-3 ${index < members.length - 1 ? "border-b-hairline border-border" : ""}`}>
              <PersonAvatar {...member} size={38} />
              <Text className="flex-1 text-[15px] font-medium text-foreground">{member.name}</Text>
              {member.name === "You" ? <Text className="text-[12px] text-muted-foreground">This device</Text> : null}
            </View>
          ))}
        </View>

        <SectionHeading title="Notifications" />
        <View className="rounded-card bg-card px-4 py-2">
          <Toggle label="New messages" detail="A note when the others write" value={messageAlerts} onChange={setMessageAlerts} />
          <Toggle label="Album updates" detail="When a new memory is added" value={albumAlerts} onChange={setAlbumAlerts} />
          <Toggle label="Quiet hours" detail="Pause alerts overnight" value={quietHours} onChange={setQuietHours} />
        </View>

        <View className="mt-7 rounded-card bg-secondary px-4 py-4">
          <Text className="text-[15px] font-semibold text-secondary-foreground">Only the three of us</Text>
          <Text className="mt-1 text-[13px] leading-[19px] text-muted-foreground">New members are added by the space administrator, never from this screen.</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => toast.show({ message: "Sign-out becomes available when accounts are connected." })}
          className="mb-3 mt-6 min-h-[48px] flex-row items-center justify-center gap-2 rounded-hero border-hairline border-border bg-card active:bg-secondary"
        >
          <AppSymbol name="rectangle.portrait.and.arrow.right" size={18} color={colors.foreground} />
          <Text className="text-[15px] font-semibold text-foreground">Log out</Text>
        </Pressable>
        <InlineNotice>Profile edits and preferences are screen-only examples until account setup is connected.</InlineNotice>
      </PageScroll>
    </KeyboardAvoidingView>
  );
}