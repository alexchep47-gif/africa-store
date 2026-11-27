import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { Card, Field, IconCircle, PrimaryButton, Sheet, StoreHeader, StatusPill } from "@/components/store-ui";
import { getTodayMetrics, useStore } from "@/lib/store";
import { buildOrderMessage, formatCfa, openWhatsApp } from "@/lib/whatsapp";

type CartLine = { productId: string; quantity: number };

export default function CaisseScreen() {
  const { state, recordSale, addExpense } = useStore();
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customerId, setCustomerId] = useState<string>();
  const [showExpense, setShowExpense] = useState(false);
  const [expenseLabel, setExpenseLabel] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [notice, setNotice] = useState("");
  const metrics = getTodayMetrics(state);
  const cartItems = cart.map((line) => ({ ...line, product: state.products.find((product) => product.id === line.productId) })).filter((line) => line.product);
  const total = cartItems.reduce((sum, line) => sum + (line.product?.price ?? 0) * line.quantity, 0);
  const selectedCustomer = state.customers.find((customer) => customer.id === customerId);
  const addToCart = (productId: string) => setCart((current) => { const existing = current.find((line) => line.productId === productId); const product = state.products.find((item) => item.id === productId); if (!product || product.stock < (existing?.quantity ?? 0) + 1) return current; return existing ? current.map((line) => line.productId === productId ? { ...line, quantity: line.quantity + 1 } : line) : [...current, { productId, quantity: 1 }]; });
  const checkout = async (paymentMethod: "cash" | "credit" | "whatsapp") => {
    if (!cart.length) { setNotice("Ajoutez au moins un produit au panier."); return; }
    if (paymentMethod === "credit" && !customerId) { setNotice("Choisissez un client pour créer un crédit."); return; }
    const sale = await recordSale({ lines: cart, paymentMethod, customerId, amountPaid: paymentMethod === "credit" ? 0 : total });
    if (!sale) return;
    if (paymentMethod === "whatsapp") {
      const phone = selectedCustomer?.phone;
      if (!phone) { setNotice("Ajoutez le téléphone du client pour envoyer la commande."); return; }
      await openWhatsApp(phone, buildOrderMessage(state.store.name, sale.items, sale.total));
      setNotice("Commande préparée dans WhatsApp.");
    } else {
      setNotice(paymentMethod === "credit" ? "Crédit enregistré et stock mis à jour." : "Vente encaissée et stock mis à jour.");
    }
    setCart([]);
  };
  const saveExpense = () => { const amount = Number(expenseAmount.replace(/[^0-9]/g, "")); if (!expenseLabel.trim() || !amount) return; addExpense(expenseLabel.trim(), amount); setExpenseLabel(""); setExpenseAmount(""); setShowExpense(false); setNotice("Dépense ajoutée à la caisse du jour."); };
  return <ScreenContainer><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 36 }}><StoreHeader title="Caisse du jour" subtitle="Ventes, paiements et dépenses" right={<StatusPill label={`${formatCfa(metrics.revenue)} encaissés`} tone="green" />} />
    <View className="mb-4 flex-row gap-3"><Card className="flex-1" accent="#BFD5F9"><Text className="text-xs font-bold text-muted">Recettes</Text><Text className="mt-2 text-lg font-extrabold text-foreground">{formatCfa(metrics.revenue)}</Text></Card><Card className="flex-1" accent="#C9EBD9"><Text className="text-xs font-bold text-muted">Bénéfice</Text><Text className="mt-2 text-lg font-extrabold text-success">{formatCfa(metrics.profit)}</Text></Card></View>
    <View className="mb-3 flex-row items-center justify-between"><Text className="text-lg font-extrabold text-foreground">Ajouter au panier</Text><Pressable onPress={() => setShowExpense(true)}><Text className="text-sm font-bold text-primary">+ Dépense</Text></Pressable></View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: 4 }}>{state.products.map((product) => <Pressable key={product.id} onPress={() => addToCart(product.id)} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })} className="w-36 rounded-2xl bg-surface p-3" ><View className="h-20 items-center justify-center rounded-xl bg-[#EEF5FF] dark:bg-[#20324F]"><Ionicons name="cube-outline" size={28} color="#1769E0" /></View><Text numberOfLines={1} className="mt-2 text-sm font-bold text-foreground">{product.name}</Text><Text className="mt-1 text-xs font-semibold text-primary">{formatCfa(product.price)}</Text><Text className="mt-1 text-[11px] text-muted">Stock : {product.stock}</Text></Pressable>)}</ScrollView>
    <View className="mb-3 mt-6 flex-row items-center justify-between"><Text className="text-lg font-extrabold text-foreground">Panier</Text><Text className="text-sm font-bold text-muted">{cartItems.reduce((sum, line) => sum + line.quantity, 0)} article(s)</Text></View>
    <Card className="mb-4">{cartItems.length ? cartItems.map((line) => <View key={line.productId} className="flex-row items-center border-b border-border py-3 last:border-b-0"><IconCircle icon="cube-outline" size={34} /><View className="ml-3 flex-1"><Text className="text-sm font-bold text-foreground">{line.product?.name}</Text><Text className="mt-1 text-xs text-muted">{line.quantity} × {formatCfa(line.product?.price ?? 0)}</Text></View><Text className="text-sm font-extrabold text-foreground">{formatCfa((line.product?.price ?? 0) * line.quantity)}</Text><Pressable onPress={() => setCart((current) => current.filter((item) => item.productId !== line.productId))} className="ml-3"><Ionicons name="close-circle-outline" size={21} color="#B44247" /></Pressable></View>) : <View className="items-center py-6"><Ionicons name="cart-outline" size={34} color="#AEBBD2" /><Text className="mt-2 text-sm font-bold text-muted">Votre panier est vide</Text><Text className="mt-1 text-xs text-muted">Touchez un produit pour commencer</Text></View>}<View className="mt-3 flex-row items-center justify-between border-t border-border pt-3"><Text className="text-base font-bold text-foreground">Total</Text><Text className="text-xl font-extrabold text-primary">{formatCfa(total)}</Text></View></Card>
    <Text className="mb-2 text-sm font-extrabold text-foreground">Client (optionnel sauf pour crédit)</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 4 }}>{state.customers.map((customer) => <Pressable key={customer.id} onPress={() => setCustomerId(customer.id)} className={`rounded-full border px-3 py-2 ${customer.id === customerId ? "border-primary bg-[#EAF2FF] dark:bg-[#20324F]" : "border-border bg-surface"}`}><Text className={`text-xs font-bold ${customer.id === customerId ? "text-primary" : "text-foreground"}`}>{customer.name}</Text></Pressable>)}</ScrollView>
    {selectedCustomer ? <Text className="mt-2 text-xs text-muted">Sélectionné : {selectedCustomer.name} · reste {formatCfa(selectedCustomer.totalDue)}</Text> : null}
    {notice ? <View className="mt-4 rounded-2xl bg-[#EAF2FF] dark:bg-[#20324F] p-3"><Text className="text-sm font-semibold text-primary">{notice}</Text></View> : null}
    <View className="mt-5 gap-2"><PrimaryButton label="Encaisser comptant" icon="cash-outline" onPress={() => void checkout("cash")} /><View className="flex-row gap-2"><View className="flex-1"><PrimaryButton label="Créer le crédit" icon="time-outline" variant="soft" onPress={() => void checkout("credit")} /></View><View className="flex-1"><PrimaryButton label="Envoyer WhatsApp" icon="logo-whatsapp" variant="outline" onPress={() => void checkout("whatsapp")} /></View></View></View>
  </ScrollView><Sheet visible={showExpense} title="Ajouter une dépense" onClose={() => setShowExpense(false)} footer={<PrimaryButton label="Enregistrer la dépense" onPress={saveExpense} />}><View className="gap-4"><Field label="Libellé" placeholder="Ex. Transport fournisseur" value={expenseLabel} onChangeText={setExpenseLabel} /><Field label="Montant" placeholder="0" value={expenseAmount} onChangeText={setExpenseAmount} keyboardType="numeric" /></View></Sheet></ScreenContainer>;
}
