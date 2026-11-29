import { sql, ensureSchema } from "./db";
import type { BillingDetails } from "./invoices";

// Přehled online (placených) objednávek pro admina: kurzy a dárkové poukazy. Členství se do přehledu nepočítá.
// Data jsou v tabulce `payments` (jeden řádek na zaplacenou Stripe platbu), doplněná o přihlášku, termín a poukaz.

export interface OrderItem {
  id: string; // ID Stripe Checkout Session
  kind: "kurz" | "poukaz";
  description: string;
  amountCzk: number;
  refundedCzk: number;
  paidAt: string;
  paymentIntent?: string;
  billing: BillingDetails | null;
  invoiceStatus: "pending" | "issued" | "none";
  invoiceNumber?: string;
  archived: boolean;
  signup?: {
    id: string;
    status: string;
    name: string;
    contact: string;
    people: number;
    note?: string;
    phone?: string;
    notifyEmail?: string;
    heardAbout?: string;
  };
  term?: { bookingId: string; title: string; date: string; startTime: string; endTime: string };
  voucher?: {
    id: string;
    code: string;
    status: "active" | "redeemed";
    expiresAt: string;
    people: number;
    castingCount: number;
    buyerPhone?: string;
    recipientName?: string;
    recipientEmail?: string;
    recipientPhone?: string;
    message?: string;
    heardAbout?: string;
    redeemedAt?: string;
  };
}

const iso = (v: unknown): string => (v ? (typeof v === "string" ? v : (v as Date).toISOString()) : "");
const day = (v: unknown): string => {
  if (!v) return "";
  if (typeof v === "string") return v.slice(0, 10);
  const d = v as Date;
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
};
const opt = (v: unknown): string | undefined => (v == null || v === "" ? undefined : String(v));

export const orderStore = {
  async list(): Promise<OrderItem[]> {
    await ensureSchema();
    const rows = await sql`
      SELECT p.id, p.kind, p.description, p.amount_czk, p.refunded_czk, p.paid_at, p.payment_intent, p.billing,
             p.invoice_status, p.invoice_number,
             s.id AS s_id, s.status AS s_status, s.name AS s_name, s.contact AS s_contact, s.people AS s_people, s.note AS s_note,
             s.phone AS s_phone, s.notify_email AS s_notify, s.heard_about AS s_heard,
             b.id AS b_id, b.title AS b_title, b.date AS b_date, b.start_time AS b_start, b.end_time AS b_end,
             v.id AS v_id, v.code AS v_code, v.status AS v_status, v.expires_at AS v_expires, v.people AS v_people, v.casting_count AS v_casting,
             v.buyer_phone AS v_buyer_phone, v.recipient_name AS v_rname, v.recipient_email AS v_remail, v.recipient_phone AS v_rphone,
             v.message AS v_message, v.heard_about AS v_heard, v.redeemed_at AS v_redeemed,
             vb.id AS vb_id, vb.title AS vb_title, vb.date AS vb_date, vb.start_time AS vb_start, vb.end_time AS vb_end
      FROM payments p
      LEFT JOIN course_signups s ON s.id = p.signup_id
      LEFT JOIN bookings b ON b.id = s.booking_id
      LEFT JOIN vouchers v ON v.stripe_session = p.id
      LEFT JOIN bookings vb ON vb.id = v.booking_id
      WHERE p.status = 'paid' AND p.kind IN ('kurz', 'poukaz')
      ORDER BY p.paid_at DESC NULLS LAST
    `;
    const today = new Date().toISOString().slice(0, 10);
    const now = Date.now();
    return rows.map((r): OrderItem => {
      let billing: BillingDetails | null = null;
      try {
        billing = r.billing ? (JSON.parse(r.billing as string) as BillingDetails) : null;
      } catch {
        billing = null;
      }
      const kind = r.kind as "kurz" | "poukaz";
      const amountCzk = Number(r.amount_czk ?? 0);
      const refundedCzk = Number(r.refunded_czk ?? 0);
      const fullyRefunded = amountCzk > 0 && refundedCzk >= amountCzk;
      const item: OrderItem = {
        id: r.id as string,
        kind,
        description: (r.description as string) ?? "",
        amountCzk,
        refundedCzk,
        paidAt: iso(r.paid_at),
        paymentIntent: opt(r.payment_intent),
        billing,
        invoiceStatus: r.invoice_status === "issued" ? "issued" : r.invoice_status === "pending" ? "pending" : "none",
        invoiceNumber: opt(r.invoice_number),
        archived: false,
      };
      if (r.s_id) {
        item.signup = {
          id: r.s_id as string,
          status: r.s_status as string,
          name: r.s_name as string,
          contact: r.s_contact as string,
          people: Number(r.s_people ?? 1),
          note: opt(r.s_note),
          phone: opt(r.s_phone),
          notifyEmail: opt(r.s_notify),
          heardAbout: opt(r.s_heard),
        };
      }
      const bk = r.b_id
        ? { id: r.b_id, title: r.b_title, date: r.b_date, start: r.b_start, end: r.b_end }
        : r.vb_id
          ? { id: r.vb_id, title: r.vb_title, date: r.vb_date, start: r.vb_start, end: r.vb_end }
          : null;
      if (bk) item.term = { bookingId: bk.id as string, title: bk.title as string, date: day(bk.date), startTime: bk.start as string, endTime: bk.end as string };
      if (r.v_id) {
        item.voucher = {
          id: r.v_id as string,
          code: r.v_code as string,
          status: r.v_status === "redeemed" ? "redeemed" : "active",
          expiresAt: iso(r.v_expires),
          people: Number(r.v_people ?? 1),
          castingCount: Number(r.v_casting ?? 0),
          buyerPhone: opt(r.v_buyer_phone),
          recipientName: opt(r.v_rname),
          recipientEmail: opt(r.v_remail),
          recipientPhone: opt(r.v_rphone),
          message: opt(r.v_message),
          heardAbout: opt(r.v_heard),
          redeemedAt: iso(r.v_redeemed) || undefined,
        };
      }
      // Archiv: kurz po termínu, stornovaná přihláška nebo smazaný termín (přihláška už neexistuje), poukaz uplatněný nebo propadlý; plně vrácená platba vždy.
      if (kind === "kurz") {
        const cancelled = item.signup ? item.signup.status === "cancelled" || item.signup.status === "rejected" : false;
        item.archived = fullyRefunded || cancelled || !item.signup || (item.term ? item.term.date < today : false);
      } else {
        item.archived = fullyRefunded || item.voucher?.status === "redeemed" || (item.voucher ? new Date(item.voucher.expiresAt).getTime() < now : false);
      }
      return item;
    });
  },
};
