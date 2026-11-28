import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { Card, IconCircle, StatusPill, StoreHeader, SyncPill } from "@/components/store-ui";
import { useStore, getTodayMetrics } from "@/lib/store";
import { formatCfa } from "@/lib/whatsapp";
import { useColors } from "@/hooks/use-colors";

export default function HomeScreen() {
  const router = useRouter();
  const { state, syncStatus } = useStore();
  const colors = useColors();
  const metrics = getTodayMetrics(state);
  const lowStock = state.products.filter((product) => product.stock <= product.lowStockThreshold);
  return <ScreenContainer>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 32 }}>
      <StoreHeader title={state.store.name} subtitle={`Bonjour, ${state.store.sellerName} · Aujourd'hui`} right={<SyncPill status={syncStatus} />} />
      <Text className="mb-3 text-2xl font-extrabold text-foreground">Vue d’ensemble</Text>
      <Card accent="#BFD5F9" className="mb-3 overflow-hidden bg-[#EEF5FF] dark:bg-[#20324F]">
        <View className="flex-row items-start justify-between"><View><Text className="text-sm font-semibold text-muted">Vendu aujourd'hui</Text><Text className="mt-1 text-3xl font-extrabold text-foreground">{formatCfa(metrics.gross)}</Text></View><IconCircle icon="trending-up" color="#1769E0" size={46} /></View>
        <View className="mt-4 flex-row items-center gap-2"><StatusPill label="+12% vs hier" tone="green" icon="arrow-up" /><Text className="text-xs text-muted">{metrics.sales.length} vente{metrics.sales.length > 1 ? "s" : ""} enregistrée{metrics.sales.length > 1 ? "s" : ""}</Text></View>
      </Card>
      <View className="mb-5 flex-row gap-3"><Card className="flex-1" accent="#D6E3F7"><Text className="text-xs font-semibold text-muted">À recevoir</Text><Text className="mt-2 text-xl font-extrabold text-foreground">{formatCfa(metrics.due)}</Text><Text className="mt-1 text-xs text-muted">{state.customers.filter((customer) => customer.totalDue > 0).length} paiement{state.customers.filter((customer) => customer.totalDue > 0).length > 1 ? "s" : ""} en attente</Text></Card><Card className="flex-1" accent="#F3DDB2"><Text className="text-xs font-semibold text-muted">Stock faible</Text><Text className="mt-2 text-xl font-extrabold text-foreground">{lowStock.length}</Text><Text className="mt-1 text-xs text-muted">produit{lowStock.length > 1 ? "s" : ""} à surveiller</Text></Card></View>
      <View className="mb-3 flex-row items-center justify-between"><Text className="text-lg font-extrabold text-foreground">Actions rapides</Text><Pressable onPress={() => router.push("/caisse")}><Text className="text-sm font-bold text-primary">Ouvrir la caisse</Text></Pressable></View>
      <View className="mb-6 flex-row gap-3"><Pressable onPress={() => router.push("/caisse")} style={({ pressed }) => ({ backgroundColor: colors.primary, opacity: pressed ? 0.7 : 1 })} className="flex-1 rounded-2xl p-4"><Ionicons name="cart-outline" size={22} color="#fff" /><Text className="mt-3 text-sm font-bold text-white">Nouvelle vente</Text><Text className="mt-1 text-xs text-white/75">Encaisser ou créer un crédit</Text></Pressable><Pressable onPress={() => router.push("/stock")} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })} className="flex-1 rounded-2xl bg-surface p-4" ><Ionicons name="cube-outline" size={22} color={colors.primary} /><Text className="mt-3 text-sm font-bold text-foreground">Ajouter un produit</Text><Text className="mt-1 text-xs text-muted">Mettre à jour le stock</Text></Pressable></View>
      {lowStock.length ? <Pressable onPress={() => router.push("/stock")} className="mb-6 flex-row items-center gap-3 rounded-2xl bg-[#FFF5DF] dark:bg-[#463618] p-4"><IconCircle icon="warning-outline" color="#C27D13" size={38} /><View className="flex-1"><Text className="text-sm font-extrabold text-foreground">Attention au stock</Text><Text className="mt-1 text-xs leading-4 text-muted">{lowStock.slice(0, 2).map((product) => product.name).join(" · ")} {lowStock.length > 2 ? "…" : ""}</Text></View><Ionicons name="chevron-forward" size={18} color="#A96A00" /></Pressable> : null}
      <View className="mb-3 flex-row items-center justify-between"><Text className="text-lg font-extrabold text-foreground">Activité récente</Text><Pressable onPress={() => router.push("/caisse")}><Text className="text-sm font-bold text-primary">Voir tout</Text></Pressable></View>
      <Card>{state.sales.slice(0, 4).map((sale) => <View key={sale.id} className="flex-row items-center border-b border-border py-3 last:border-b-0"><IconCircle icon={sale.paymentMethod === "credit" ? "document-text-outline" : "bag-handle-outline"} color={sale.paymentMethod === "credit" ? "#E9A531" : "#2E9B73"} size={36} /><View className="ml-3 flex-1"><Text className="text-sm font-bold text-foreground">{sale.paymentMethod === "credit" ? "Commande à crédit" : "Vente"}</Text><Text className="mt-0.5 text-xs text-muted">{sale.customerName ?? "Client comptant"} · {new Date(sale.createdAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</Text></View><View className="items-end"><Text className={`text-sm font-extrabold ${sale.paymentMethod === "credit" ? "text-warning" : "text-success"}`}>{sale.paymentMethod === "credit" ? `À recevoir ${formatCfa(sale.total - sale.amountPaid)}` : `+${formatCfa(sale.amountPaid)}`}</Text></View></View>)}</Card>
    </ScrollView>
  </ScreenContainer>;
}
