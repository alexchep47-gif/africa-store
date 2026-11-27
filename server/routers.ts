import { z } from "zod";
import { getSessionCookieName, getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { pullStore, saveStoreSnapshot } from "./db";
import type { StoreSnapshot } from "../shared/types";

const storeSnapshotSchema: z.ZodType<StoreSnapshot> = z.object({
  ownerKey: z.string().min(8).max(128),
  store: z.object({ id: z.string().min(8).max(36), ownerKey: z.string().min(8).max(128), name: z.string().min(1).max(120), sellerName: z.string().min(1).max(120), currency: z.literal("XOF"), premium: z.boolean(), verified: z.boolean(), trustScore: z.number().int().min(0).max(100), createdAt: z.string(), updatedAt: z.string() }),
  products: z.array(z.object({ id: z.string().min(8).max(36), name: z.string().min(1).max(160), category: z.string().max(80), price: z.number().int().nonnegative(), stock: z.number().int().nonnegative(), lowStockThreshold: z.number().int().nonnegative(), photoUri: z.string().max(4000).optional(), createdAt: z.string(), updatedAt: z.string() })),
  customers: z.array(z.object({ id: z.string().min(8).max(36), name: z.string().min(1).max(160), phone: z.string().max(40), totalPaid: z.number().int().nonnegative(), totalDue: z.number().int().nonnegative(), createdAt: z.string(), updatedAt: z.string() })),
  sales: z.array(z.object({ id: z.string().min(8).max(36), customerId: z.string().optional(), customerName: z.string().optional(), paymentMethod: z.enum(["cash", "credit", "whatsapp"]), total: z.number().int().nonnegative(), amountPaid: z.number().int().nonnegative(), createdAt: z.string(), items: z.array(z.object({ id: z.string().min(8).max(36), productId: z.string().min(8).max(36), productName: z.string().min(1).max(160), quantity: z.number().int().positive(), unitPrice: z.number().int().nonnegative(), lineTotal: z.number().int().nonnegative() })) })),
  expenses: z.array(z.object({ id: z.string().min(8).max(36), label: z.string().min(1).max(160), amount: z.number().int().nonnegative(), createdAt: z.string() })),
  updatedAt: z.string(),
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(getSessionCookieName(ctx.req), { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  sync: router({
    pull: publicProcedure.input(z.object({ ownerKey: z.string().min(8).max(128) })).query(async ({ input }) => await pullStore(input.ownerKey)),
    snapshot: publicProcedure.input(storeSnapshotSchema).mutation(async ({ input }) => await saveStoreSnapshot(input)),
  }),
  integrations: router({
    premium: publicProcedure.mutation(async () => process.env.FLUTTERWAVE_SECRET_KEY ? ({ status: "ready" as const, provider: "flutterwave" as const, message: "Flutterwave est prêt à créer une session de paiement." }) : ({ status: "needs_configuration" as const, provider: "flutterwave" as const })),
    identity: publicProcedure.mutation(async () => process.env.SMILE_ID_PARTNER_ID && process.env.SMILE_ID_API_KEY ? ({ status: "ready" as const, provider: "smile_id" as const, message: "Smile ID est prêt à démarrer une vérification." }) : ({ status: "needs_configuration" as const, provider: "smile_id" as const })),
  }),
});

export type AppRouter = typeof appRouter;
