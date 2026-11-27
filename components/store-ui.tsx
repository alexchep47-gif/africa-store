import { Ionicons } from "@expo/vector-icons";
import { useState, type ReactNode } from "react";
import { Modal, Pressable, ScrollView, Text, TextInput, View, type TextInputProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/use-colors";
import type { StoreContextValue } from "@/lib/store";
import { useThemeContext } from "@/lib/theme-provider";

export function StoreHeader({ title, subtitle, icon = "storefront-outline", right }: { title: string; subtitle?: string; icon?: keyof typeof Ionicons.glyphMap; right?: ReactNode }) {
  const colors = useColors();
  return <View className="mb-5 flex-row items-center justify-between"><View className="flex-row items-center gap-3"><View className="h-11 w-11 items-center justify-center rounded-2xl bg-surface shadow-sm" style={{ borderColor: colors.border, borderWidth: 1 }}><Ionicons name={icon} size={22} color={colors.primary} /></View><View><Text className="text-xl font-extrabold text-foreground">{title}</Text>{subtitle ? <Text className="mt-0.5 text-xs font-medium text-muted">{subtitle}</Text> : null}</View></View>{right}</View>;
}

export function Card({ children, className = "", accent }: { children: ReactNode; className?: string; accent?: string }) {
  const colors = useColors();
  return <View className={`rounded-3xl bg-surface p-4 shadow-sm ${className}`} style={{ borderColor: accent ?? colors.border, borderWidth: 1 }}>{children}</View>;
}

export function IconCircle({ icon, color = "#1769E0", size = 42 }: { icon: keyof typeof Ionicons.glyphMap; color?: string; size?: number }) {
  return <View style={{ width: size, height: size, backgroundColor: `${color}18` }} className="items-center justify-center rounded-full"><Ionicons name={icon} size={size * 0.48} color={color} /></View>;
}

export function PrimaryButton({ label, onPress, icon, variant = "primary", disabled = false }: { label: string; onPress: () => void; icon?: keyof typeof Ionicons.glyphMap; variant?: "primary" | "outline" | "soft"; disabled?: boolean }) {
  const colors = useColors();
  const backgroundColor = variant === "primary" ? colors.primary : variant === "soft" ? `${colors.primary}14` : colors.surface;
  const textColor = variant === "primary" ? "#FFFFFF" : colors.primary;
  return <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => [{ backgroundColor, borderColor: colors.primary, borderWidth: variant === "outline" ? 1 : 0, opacity: disabled ? 0.45 : pressed ? 0.78 : 1 }]} className="min-h-12 flex-row items-center justify-center gap-2 rounded-2xl px-4"><>{icon ? <Ionicons name={icon} size={19} color={textColor} /> : null}</><Text style={{ color: textColor }} className="text-sm font-bold">{label}</Text></Pressable>;
}

export function StatusPill({ label, tone = "blue", icon }: { label: string; tone?: "blue" | "green" | "orange" | "red" | "gray"; icon?: keyof typeof Ionicons.glyphMap }) {
  const { colorScheme } = useThemeContext();
  const palette = { blue: { bg: colorScheme === "dark" ? "#203A67" : "#EAF2FF", text: colorScheme === "dark" ? "#8DB8FF" : "#1769E0" }, green: { bg: colorScheme === "dark" ? "#173F36" : "#E7F7F0", text: colorScheme === "dark" ? "#72E0B5" : "#25865F" }, orange: { bg: colorScheme === "dark" ? "#4A3518" : "#FFF3D9", text: colorScheme === "dark" ? "#FFD27A" : "#A96A00" }, red: { bg: colorScheme === "dark" ? "#4A242A" : "#FFE9EA", text: colorScheme === "dark" ? "#FF9DA3" : "#B44247" }, gray: { bg: colorScheme === "dark" ? "#2B3B55" : "#EFF2F6", text: colorScheme === "dark" ? "#C1CEE5" : "#6B7892" } }[tone];
  return <View style={{ backgroundColor: palette.bg }} className="flex-row items-center gap-1 rounded-full px-2.5 py-1"><>{icon ? <Ionicons name={icon} size={12} color={palette.text} /> : null}</><Text style={{ color: palette.text }} className="text-[11px] font-bold">{label}</Text></View>;
}

export function Field({ label, placeholder, value, onChangeText, keyboardType = "default", ...props }: TextInputProps & { label: string }) {
  const colors = useColors();
  return <View className="gap-2"><Text className="text-xs font-bold uppercase tracking-wide text-muted">{label}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={colors.muted} keyboardType={keyboardType} className="min-h-12 rounded-2xl bg-background px-4 text-base text-foreground" style={{ borderColor: colors.border, borderWidth: 1 }} {...props} /></View>;
}

export function Sheet({ visible, title, onClose, children, footer }: { visible: boolean; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}><View className="flex-1 justify-end bg-black/30"><View className="max-h-[92%] rounded-t-[32px] bg-background px-5 pt-4" style={{ paddingBottom: Math.max(insets.bottom, 18) }}><View className="mb-4 flex-row items-center justify-between"><Text className="text-xl font-extrabold text-foreground">{title}</Text><Pressable onPress={onClose} className="h-9 w-9 items-center justify-center rounded-full bg-surface"><Ionicons name="close" size={20} color="#6B7892" /></Pressable></View><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>{children}</ScrollView>{footer ? <View className="pt-3">{footer}</View> : null}</View></View></Modal>;
}

export function SyncPill({ status }: { status: StoreContextValue["syncStatus"] }) {
  const statusMap: Record<StoreContextValue["syncStatus"], { label: string; tone: "blue" | "green" | "orange" | "red" | "gray"; icon: keyof typeof Ionicons.glyphMap }> = { loading: { label: "Préparation", tone: "gray", icon: "time-outline" }, synced: { label: "Synchronisé", tone: "green", icon: "cloud-done-outline" }, pending: { label: "Synchronisation…", tone: "blue", icon: "sync-outline" }, offline: { label: "Hors ligne · enregistré", tone: "orange", icon: "cloud-offline-outline" } };
  const item = statusMap[status];
  return <StatusPill label={item.label} tone={item.tone} icon={item.icon} />;
}

export function EmptyState({ icon, title, subtitle }: { icon: keyof typeof Ionicons.glyphMap; title: string; subtitle: string }) {
  return <View className="items-center rounded-3xl border border-dashed border-border bg-surface px-6 py-8"><IconCircle icon={icon} color="#1769E0" size={52} /><Text className="mt-3 text-base font-extrabold text-foreground">{title}</Text><Text className="mt-1 text-center text-sm leading-5 text-muted">{subtitle}</Text></View>;
}
