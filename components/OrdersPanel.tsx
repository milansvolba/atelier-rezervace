"use client";

import { useEffect, useMemo, useState } from "react";
import type { OrderItem } from "@/lib/orders";

// Přehled online (placených) objednávek kurzů a dárkových poukazů (jen admin).
// Filtr Aktivní / Archiv / Vše, druh, hledání; po rozkliknutí všechny údaje a akce (kontakt, storno, poukaz znovu / uplatnit).

const fmtD = (s: string) => {
  if (!s) return "";
  const d = new Date(s);
  return d.getDate() + ". " + (d.getMonth() + 1) + ". " + d.getFullYear();
};
const fmtDay = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return d + ". " + m + ". " + y;
};
const czk = (n: number) => n.toLocaleString("cs-CZ") + " Kč";
const btn = "h-8 px-3 rounded-full border border-brand-inkSoft/50 text-sm sm:text-xs inline-flex items-center";

function Cancel({ order, onDone }: { order: OrderItem; onDone: (msg: string) => void }) {
  const s = order.signup!;
  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState<{ paid: boolean; amountCzk: number; refundedCzk: number; refundable: number; percent: number; suggested: number } | null>(null);
  const [refund, setRefund] = useState("0");
  const [notify, setNotify] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const hasMail = s.contact.includes("@") || (s.notifyEmail ?? "").includes("@");

  async function start() {
    setOpen(true);
    setErr("");
    const res = await fetch(`/api/signups/${s.id}/cancel`);
    if (res.ok) {
      const d = await res.json();
      setInfo(d);
      setRefund(String(d.suggested));
      setNotify(hasMail);
    } else setErr("Nepodařilo se načíst údaje o platbě.");
  }
  async function confirm() {
    setBusy(true);
    setErr("");
    const res = await fetch(`/api/signups/${s.id}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refundCzk: Number(refund) || 0, notify }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) onDone(data.refunded > 0 ? `Přihláška stornována, vráceno ${data.refunded} Kč.` : "Přihláška stornována, místa uvolněna.");
    else setErr(data.error || "Storno se nepodařilo.");
  }

  if (!open)
    return (
      <button onClick={start} className={btn + " border-red-300 text-red-700"}>
        Stornovat
      </button>
    );
  return (
    <div className="w-full rounded-md bg-gray-50 border border-gray-200 p-3 space-y-2 text-base sm:text-sm">
      {!info ? (
        <p className="text-gray-700 sm:text-gray-500">{err || "Načítám…"}</p>
      ) : (
        <>
          <p>
            Zaplaceno online: <strong>{czk(info.amountCzk)}</strong>
            {info.refundedCzk > 0 ? ` (již vráceno ${czk(info.refundedCzk)})` : ""}. Navržená vratka podle pravidla ({info.percent} %): {czk(info.suggested)}.
          </p>
          <label className="block">
            Vrátit (Kč, 0 = bez vratky, max {info.refundable})
            <input type="number" min={0} max={info.refundable} value={refund} onChange={(e) => setRefund(e.target.value)} className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2" />
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} disabled={!hasMail} />
            Poslat účastníkovi e-mail o stornu
          </label>
          {err && <p className="text-red-600">{err}</p>}
          <div className="flex flex-wrap justify-end gap-2">
            <button onClick={() => setOpen(false)} className="h-9 px-3 rounded-full border border-brand-inkSoft/50 text-base sm:text-sm">
              Zpět
            </button>
            <button onClick={confirm} disabled={busy} className="h-9 px-3 rounded-full bg-red-600 text-white text-base sm:text-sm disabled:opacity-50">
              {busy ? "Ruším…" : "Potvrdit storno"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function Row({ k, v }: { k: string; v?: React.ReactNode }) {
  if (v == null || v === "" || v === false) return null;
  return (
    <p className="text-sm sm:text-xs text-gray-600">
      <span className="text-gray-600 sm:text-gray-400">{k}: </span>
      {v}
    </p>
  );
}

export default function OrdersPanel({ onClose, onOpenTerm }: { onClose: () => void; onOpenTerm?: (bookingId: string) => void }) {
  const [rows, setRows] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [state, setState] = useState<"aktivni" | "archiv" | "vse">("aktivni");
  const [kind, setKind] = useState<"vse" | "kurz" | "poukaz">("vse");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  async function load() {
    const r = await fetch("/api/admin/objednavky");
    if (r.ok) setRows(await r.json());
    else setError("Objednávky se nepodařilo načíst.");
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, []);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((o) => {
      if (state === "aktivni" && o.archived) return false;
      if (state === "archiv" && !o.archived) return false;
      if (kind !== "vse" && o.kind !== kind) return false;
      if (!needle) return true;
      const hay = [o.description, o.billing?.name, o.billing?.company, o.billing?.email, o.signup?.name, o.signup?.contact, o.voucher?.code, o.voucher?.recipientName, o.term?.title].join(" ").toLowerCase();
      return hay.includes(needle);
    });
  }, [rows, state, kind, q]);

  async function resend(o: OrderItem) {
    if (!o.voucher) return;
    if (!window.confirm("Poslat poukaz s PDF znovu na " + (o.billing?.email || "kupujícího") + "?")) return;
    const res = await fetch("/api/vouchers/" + o.voucher.id, { method: "POST" });
    setMsg(res.ok ? "E-mail s poukazem byl odeslán." : "Odeslání se nepodařilo.");
  }
  async function setStatus(o: OrderItem, status: "active" | "redeemed") {
    if (!o.voucher) return;
    await fetch("/api/vouchers/" + o.voucher.id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    setMsg(status === "redeemed" ? "Poukaz označen jako uplatněný." : "Poukaz je znovu aktivní.");
    load();
  }

  const pill = (active: boolean) => "h-8 px-3 rounded-md text-sm sm:text-xs " + (active ? "btn-primary" : "border border-gray-300 text-gray-600");

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-xl p-5 w-full max-w-3xl space-y-3 max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <p className="font-medium">Objednávky ({shown.length})</p>
          <button onClick={onClose} className="text-gray-600 sm:text-gray-400 hover:text-gray-700 text-base sm:text-sm" aria-label="Zavřít">
            ✕
          </button>
        </div>
        <p className="text-sm sm:text-xs text-gray-700 sm:text-gray-500">Online zaplacené objednávky kurzů a dárkových poukazů. Členství tu není. Archiv: kurz po termínu nebo stornovaný, poukaz uplatněný, propadlý nebo plně vrácený.</p>

        <div className="flex flex-wrap gap-2">
          {([["aktivni", "Aktivní"], ["archiv", "Archiv"], ["vse", "Vše"]] as const).map(([k, t]) => (
            <button key={k} onClick={() => setState(k)} className={pill(state === k)}>
              {t}
            </button>
          ))}
          <span className="w-px bg-gray-200 mx-1" />
          {([["vse", "Kurzy i poukazy"], ["kurz", "Kurzy"], ["poukaz", "Poukazy"]] as const).map(([k, t]) => (
            <button key={k} onClick={() => setKind(k)} className={pill(kind === k)}>
              {t}
            </button>
          ))}
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Hledat podle jména, e-mailu, kódu poukazu, kurzu…" className="w-full h-10 border border-brand-inkSoft/60 rounded-md px-3 text-base sm:text-sm" />
        {msg && <p className="text-base sm:text-sm text-gray-700">{msg}</p>}
        {error && <p className="text-base sm:text-sm text-red-600">{error}</p>}
        {loading && <p className="text-base sm:text-sm text-gray-600 sm:text-gray-400">Načítám…</p>}
        {!loading && shown.length === 0 && !error && <p className="text-base sm:text-sm text-gray-600 sm:text-gray-400">Nic k zobrazení.</p>}

        <div className="space-y-2">
          {shown.map((o) => {
            const buyer = o.billing?.company || o.billing?.name || o.signup?.name || "—";
            const email = o.billing?.email || (o.signup?.contact.includes("@") ? o.signup.contact : "");
            const phone = o.signup?.phone || o.voucher?.buyerPhone || o.billing?.phone || "";
            const open = openId === o.id;
            return (
              <div key={o.id} className="border border-gray-200 rounded-md text-base sm:text-sm">
                <button onClick={() => setOpenId(open ? null : o.id)} className="w-full text-left p-3 flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                  <span className="min-w-0">
                    <span className={"inline-block text-xs sm:text-[11px] rounded px-1.5 py-0.5 mr-2 " + (o.kind === "kurz" ? "bg-brand-sea/10 text-brand-sea" : "bg-brand-accentSoft/50 text-brand-accentDark")}>{o.kind === "kurz" ? "kurz" : "poukaz"}</span>
                    <span className="font-medium">{buyer}</span>
                    <span className="block text-sm sm:text-xs text-gray-700 sm:text-gray-500 break-words">
                      {o.description}
                      {o.term ? " · " + fmtDay(o.term.date) + " " + o.term.startTime : ""}
                      {o.voucher ? " · " + o.voucher.code : ""}
                    </span>
                  </span>
                  <span className="text-right text-sm sm:text-xs text-gray-700 sm:text-gray-500 shrink-0">
                    <span className="block text-base sm:text-sm text-gray-900">{czk(o.amountCzk)}</span>
                    {o.refundedCzk > 0 && <span className="block text-red-700">vráceno {czk(o.refundedCzk)}</span>}
                    zaplaceno {fmtD(o.paidAt)}
                    {o.archived && <span className="block text-gray-600 sm:text-gray-400">archiv</span>}
                  </span>
                </button>
                {open && (
                  <div className="border-t border-gray-100 p-3 space-y-1">
                    <Row k="Kupující" v={[o.billing?.name, o.billing?.company].filter(Boolean).join(" · ")} />
                    <Row k="E-mail" v={email} />
                    <Row k="Telefon" v={phone} />
                    <Row k="Adresa" v={o.billing ? [o.billing.address.line1, o.billing.address.city, o.billing.address.postalCode].filter(Boolean).join(", ") : ""} />
                    <Row k="IČO" v={o.billing?.ico} />
                    {o.term && <Row k="Termín" v={o.term.title + " · " + fmtDay(o.term.date) + " " + o.term.startTime + "–" + o.term.endTime} />}
                    {o.signup && (
                      <>
                        <Row k="Přihláška" v={o.signup.status === "confirmed" ? "potvrzená" : o.signup.status === "cancelled" ? "stornovaná" : o.signup.status} />
                        <Row k="Počet osob" v={o.signup.people} />
                        <Row k="Poznámka" v={o.signup.note} />
                        <Row k="E-mail pro změny (obdarovaný)" v={o.signup.notifyEmail} />
                        <Row k="Odkud nás zná" v={o.signup.heardAbout} />
                      </>
                    )}
                    {o.voucher && (
                      <>
                        <Row k="Kód poukazu" v={o.voucher.code} />
                        <Row k="Stav poukazu" v={o.voucher.status === "redeemed" ? "uplatněný" + (o.voucher.redeemedAt ? " " + fmtD(o.voucher.redeemedAt) : "") : new Date(o.voucher.expiresAt) < new Date() ? "propadlý" : "aktivní"} />
                        <Row k="Platí do" v={fmtD(o.voucher.expiresAt)} />
                        <Row k="Počet osob" v={o.voucher.people} />
                        <Row k="Odlitky" v={o.voucher.castingCount > 0 ? o.voucher.castingCount : ""} />
                        <Row k="Pro" v={o.voucher.recipientName} />
                        <Row k="Kontakt na obdarovaného" v={[o.voucher.recipientEmail, o.voucher.recipientPhone].filter(Boolean).join(", ")} />
                        <Row k="Vzkaz" v={o.voucher.message} />
                        <Row k="Odkud nás zná" v={o.voucher.heardAbout} />
                      </>
                    )}
                    <Row k="Doklad" v={o.invoiceStatus === "pending" ? "firma, čeká na vystavení v Caflou" : o.invoiceStatus === "issued" ? "vystaven" + (o.invoiceNumber ? " (" + o.invoiceNumber + ")" : "") : "soukromá osoba, stačí potvrzení ze Stripe"} />
                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      {email && (
                        <a href={"mailto:" + email} className={btn}>
                          Napsat e-mail
                        </a>
                      )}
                      {phone && (
                        <a href={"tel:" + phone.replace(/\s+/g, "")} className={btn}>
                          Zavolat
                        </a>
                      )}
                      {o.term && onOpenTerm && (
                        <button onClick={() => onOpenTerm(o.term!.bookingId)} className={btn}>
                          Otevřít termín
                        </button>
                      )}
                      {o.paymentIntent && (
                        <a href={"https://dashboard.stripe.com/payments/" + o.paymentIntent} target="_blank" rel="noopener noreferrer" className={btn}>
                          Platba ve Stripe
                        </a>
                      )}
                      {o.voucher && (
                        <>
                          <a href={"/api/vouchers/pdf?id=" + o.voucher.id} target="_blank" rel="noreferrer" className={btn}>
                            Stáhnout PDF
                          </a>
                          <button onClick={() => resend(o)} className={btn}>
                            Poslat znovu
                          </button>
                          <button onClick={() => setStatus(o, o.voucher!.status === "active" ? "redeemed" : "active")} className={btn}>
                            {o.voucher.status === "active" ? "Označit jako uplatněný" : "Vrátit mezi aktivní"}
                          </button>
                        </>
                      )}
                      {o.signup && o.signup.status === "confirmed" && (
                        <Cancel
                          order={o}
                          onDone={(m) => {
                            setMsg(m);
                            load();
                          }}
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
