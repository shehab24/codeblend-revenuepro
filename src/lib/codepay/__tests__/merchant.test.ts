import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { authenticateMerchant, findMerchantPayment, type MerchantDb } from "../merchant";

// In-memory fake of the two Prisma calls the status endpoint uses
const users = [
  { id: "m_alice", codepayApiKey: "cp_key_a", codepayApiSecret: "cp_sec_a", bkashTrackerAllowed: true, codepayActive: true },
  { id: "m_bob", codepayApiKey: "cp_key_b", codepayApiSecret: "cp_sec_b", bkashTrackerAllowed: true, codepayActive: true },
  { id: "m_off", codepayApiKey: "cp_key_off", codepayApiSecret: "cp_sec_off", bkashTrackerAllowed: false, codepayActive: true },
  { id: "m_sus", codepayApiKey: "cp_key_sus", codepayApiSecret: "cp_sec_sus", bkashTrackerAllowed: true, codepayActive: false },
];
const payments = [
  { id: "pay_alice_1", userId: "m_alice", orderId: "ORD-1", status: "expired", createdAt: new Date("2026-11-20T10:00:00Z") },
  { id: "pay_alice_2", userId: "m_alice", orderId: "ORD-1", status: "completed", createdAt: new Date("2026-11-20T11:00:00Z") },
  { id: "pay_alice_3", userId: "m_alice", orderId: "ORD-1", status: "pending", createdAt: new Date("2026-11-20T12:00:00Z") },
  { id: "pay_alice_4", userId: "m_alice", orderId: "ORD-2", status: "pending", createdAt: new Date("2026-11-21T09:00:00Z") },
  { id: "pay_bob_1", userId: "m_bob", orderId: "ORD-9", status: "completed", createdAt: new Date("2026-11-21T10:00:00Z") },
];

const matches = (row: any, where: any) => Object.entries(where).every(([k, v]) => row[k] === v);
const db: MerchantDb = {
  user: { findFirst: async ({ where }) => users.find((u) => matches(u, where)) ?? null },
  codePayPayment: {
    findFirst: async ({ where, orderBy }: any) => {
      let rows = payments.filter((p) => matches(p, where));
      if (orderBy?.createdAt === "desc") rows = [...rows].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      return rows[0] ?? null;
    },
  },
};

const headers = (key?: string, secret?: string) => {
  const h = new Headers();
  if (key) h.set("X-CodePay-API-Key", key);
  if (secret) h.set("X-CodePay-API-Secret", secret);
  return h;
};

describe("status endpoint auth", () => {
  test("missing headers → 401", async () => {
    const r = await authenticateMerchant(db, headers());
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.status, 401);
    const r2 = await authenticateMerchant(db, headers("cp_key_a"));
    assert.equal(!r2.ok && r2.status, 401);
  });
  test("wrong secret → 401", async () => {
    const r = await authenticateMerchant(db, headers("cp_key_a", "cp_sec_b"));
    assert.equal(!r.ok && r.status, 401);
    if (!r.ok) assert.equal(r.body.message, "Invalid API credentials.");
  });
  test("tracker disabled or gateway suspended → 403 (same as checkout)", async () => {
    const off = await authenticateMerchant(db, headers("cp_key_off", "cp_sec_off"));
    const sus = await authenticateMerchant(db, headers("cp_key_sus", "cp_sec_sus"));
    assert.equal(!off.ok && off.status, 403);
    assert.equal(!sus.ok && sus.status, 403);
  });
  test("valid credentials → merchant", async () => {
    const r = await authenticateMerchant(db, headers("cp_key_a", "cp_sec_a"));
    assert.ok(r.ok);
    if (r.ok) assert.equal(r.user.id, "m_alice");
  });
});

describe("cross-merchant isolation", () => {
  test("own payment by id is found", async () => {
    const p = await findMerchantPayment(db, "m_alice", { paymentId: "pay_alice_4" });
    assert.equal(p?.id, "pay_alice_4");
  });
  test("another merchant's payment id looks exactly like a missing one", async () => {
    const other = await findMerchantPayment(db, "m_alice", { paymentId: "pay_bob_1" });
    const missing = await findMerchantPayment(db, "m_alice", { paymentId: "pay_does_not_exist" });
    assert.equal(other, null);
    assert.equal(missing, null);
  });
  test("another merchant's order_id is not found", async () => {
    assert.equal(await findMerchantPayment(db, "m_alice", { orderId: "ORD-9" }), null);
  });
  test("order_id lookup prefers the COMPLETED payment over newer attempts", async () => {
    const p = await findMerchantPayment(db, "m_alice", { orderId: "ORD-1" });
    assert.equal(p?.id, "pay_alice_2");
  });
  test("order_id lookup without a completed payment returns the latest", async () => {
    const p = await findMerchantPayment(db, "m_alice", { orderId: "ORD-2" });
    assert.equal(p?.id, "pay_alice_4");
  });
  test("no lookup key → null", async () => {
    assert.equal(await findMerchantPayment(db, "m_alice", {}), null);
  });
});
