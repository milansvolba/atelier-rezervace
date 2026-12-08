"use client";

import { useEffect, useState } from "react";
import { VOUCHER_COURSES, computeOrder } from "@/lib/pricing";
import { VOUCHER_VALID_MONTHS } from "@/lib/voucherConfig";
import { resolveHeardAbout } from "@/lib/types";
import { HeardAboutField } from "@/components/HeardAboutField";
import BillingFields from "@/components/BillingFields";
import { BillingInput, emptyBilling } from "@/lib/billingInput";
import { kc } from "@/lib/money";

interface Term {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  spotsLeft: number | null;
  courseType?: string;
}

function fmtDate(dateISO: string) {
  const [y, m, d] = dateISO.split("-").map(Number);
  return d + ". " + m + ". " + y;
}

// Veřejný nákup dárkového poukazu na kurz. Cenu vždy znovu počítá server (POST /api/vouchers/checkout);
// tady se počítá jen pro zobrazení. Odkaz z webu: /poukazy nebo /poukazy?kurz=hlava|relief.
export default function PoukazyPage() {
  const [topic, setTopic] = useState<string>(VOUCHER_COURSES[0].key);
  const [people, setPeople] = useState(1);
  const [castings, setCastings] = useState(0); // počet odlitků (0 až počet osob)
  const [terms, setTerms] = useState<Term[]>([]);
  const [bookingId, setBookingId] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [message, setMessage] = useState("");
  const [heardAbout, setHeardAbout] = useState("");
  const [heardAboutOther, setHeardAboutOther] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [billing, setBilling] = useState<BillingInput>(emptyBilling);
  // Slevový promokód (jednorázový, lib/promo.ts): ověří se na serveru, cena se při platbě počítá znovu.
  const [promoOpen, setPromoOpen] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState<null | { code: string; kind: "percent" | "fixed_price"; value: number; text: string }>(null);
  const [promoErr, setPromoErr] = useState("");
  useEffect(() => {
    setError("");
  }, [billing, people, topic, buyerEmail]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<null | "ok" | "cancel" | "firma">(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const k = q.get("kurz");
    if (k && VOUCHER_COURSES.some((c) => c.key === k)) setTopic(k);
    if (q.get("platba") === "ok") setResult("ok");
    if (q.get("platba") === "zrusena") setResult("cancel");
    fetch("/api/courses")
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setTerms(Array.isArray(d) ? d : []))
      .catch(() => setTerms([]));
  }, []);

  const course = VOUCHER_COURSES.find((c) => c.key === topic) ?? VOUCHER_COURSES[0];
  const courseTerms = terms.filter((t) => t.courseType === course.key && (t.spotsLeft === null || t.spotsLeft >= people));
  const price = computeOrder(course.pricePerPerson, people, Math.min(castings, people), course.castingPrice, promo);

  async function checkPromo() {
    setPromoErr("");
    try {
      const r = await fetch("/api/promo/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoInput, scope: "poukaz", bookingId: bookingId || undefined, email: buyerEmail || undefined }),
      });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data.ok) setPromo({ code: data.code, kind: data.kind, value: Number(data.value), text: String(data.text || "") });
      else setPromoErr(data.error || "Kód se nepodařilo ověřit, zkuste to prosím znovu.");
    } catch {
      setPromoErr("Kód se nepodařilo ověřit, zkuste to prosím znovu.");
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    // Prázdné jméno není chyba, jen se zeptáme. Bez jména se na poukaze text „Pro …“ vynechá a jde dopsat ručně.
    if (!recipientName.trim() && !window.confirm("Opravdu nechcete vyplnit jméno obdarovaného? Na poukazu pak žádné jméno nebude a půjde dopsat ručně.")) return;
    setBusy(true);
    setError("");
    try {
      if (billing.isCompany) {
        // Firma neplatí kartou: odešle se poptávka, Milan se ozve a vystaví fakturu.
        const rf = await fetch("/api/firm-inquiry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind: "poukaz",
            topic,
            people,
            casting: Math.min(castings, people),
            bookingId: bookingId || undefined,
            name: buyerName,
            email: buyerEmail,
            phone: buyerPhone,
            note: message ? "Vzkaz na poukaz: " + message + (recipientName ? "\nObdarovaný: " + recipientName : "") : recipientName ? "Obdarovaný: " + recipientName : undefined,
            heardAbout: resolveHeardAbout(heardAbout, heardAboutOther),
            billing,
            honeypot,
          }),
        });
        const fd = await rf.json().catch(() => ({}));
        if (rf.ok) {
          setResult("firma");
          setBusy(false);
          return;
        }
        setError(fd.error || "Poptávku se nepodařilo odeslat, zkuste to prosím znovu.");
        setBusy(false);
        return;
      }
      const r = await fetch("/api/vouchers/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          people,
          casting: Math.min(castings, people),
          bookingId: bookingId || undefined,
          buyerName,
          buyerEmail,
          buyerPhone: bookingId ? buyerPhone : undefined,
          recipientName,
          recipientEmail: bookingId ? recipientEmail : undefined,
          recipientPhone: bookingId ? recipientPhone : undefined,
          message,
          heardAbout: resolveHeardAbout(heardAbout, heardAboutOther),
          honeypot,
          billing,
          promoCode: promo ? promo.code : undefined,
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      setError(data.error || "Platbu se nepodařilo zahájit, zkuste to prosím znovu.");
    } catch {
      setError("Platbu se nepodařilo zahájit, zkuste to prosím znovu.");
    }
    setBusy(false);
  }

  const input = "mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2";

  if (result === "firma") {
    return (
      <main className="max-w-xl mx-auto space-y-4">
        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-3">
          <h1 className="text-xl font-semibold">Děkujeme za poptávku</h1>
          <p className="text-sm text-gray-700">Ozveme se vám s nabídkou a fakturou nejpozději do tří pracovních dní, většinou to stihneme ještě týž den. Potvrzení vám právě posíláme e-mailem.</p>
          <a href="https://ateliernapobrezi.cz" className="block text-center py-3 font-semibold btn-primary">
            Zpátky na web
          </a>
        </div>
      </main>
    );
  }

  if (result === "ok") {
    return (
      <main className="max-w-xl mx-auto space-y-4">
        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-3">
          <h1 className="text-xl font-semibold">Děkujeme, poukaz je zaplacený</h1>
          <p className="text-sm text-gray-700">Kód poukazu a návod, jak ho uplatnit, vám právě posíláme e-mailem. Pokud nic nedorazí do pár minut, mrkněte do nevyžádané pošty.</p>
          <a
            href="https://ateliernapobrezi.cz"
            className="block text-center py-3 font-semibold btn-primary"
          >
            Zpátky na web
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-xl mx-auto space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Dárkový poukaz na kurz</h1>
        <p className="text-sm text-gray-500">
          Poukaz platí {VOUCHER_VALID_MONTHS} měsíců od zaplacení. Obdarovaný si termín vybere sám na stránce kurzů, nebo mu ho vyberete rovnou vy.
        </p>
      </div>
      {result === "cancel" && (
        <p className="text-sm text-brand-accentDark bg-brand-accentSoft/30 border border-brand-accent/60 rounded-xl p-4">Platba nebyla dokončena. Můžete to zkusit znovu.</p>
      )}
      <form onSubmit={submit} className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
        <input type="text" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

        <label className="block text-sm">
          Kurz
          <select className={input} value={topic} onChange={(e) => { setTopic(e.target.value); setBookingId(""); }}>
            {VOUCHER_COURSES.map((c) => (
              <option key={c.key} value={c.key}>{c.title} — {kc(c.pricePerPerson)}/os.</option>
            ))}
          </select>
        </label>

        <div>
          <p className="text-sm font-medium mb-1">Pro kolik osob</p>
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Méně osob" disabled={people <= 1} onClick={() => { setPeople(people - 1); setBookingId(""); }} className="h-10 w-10 rounded-full border border-brand-inkSoft/50 text-lg disabled:opacity-40">−</button>
            <span className="text-xl font-semibold w-8 text-center">{people}</span>
            <button type="button" aria-label="Více osob" disabled={people >= 6} onClick={() => { setPeople(people + 1); setBookingId(""); }} className="h-10 w-10 rounded-full border border-brand-inkSoft/50 text-lg disabled:opacity-40">+</button>
          </div>
          <p className="text-xs text-gray-500 mt-1">Čím víc osob, tím větší skupinová sleva (od 2 osob).</p>
          {people >= 6 && (
            <p className="text-xs text-brand-accentDark bg-brand-accentSoft/30 border border-brand-accent/60 rounded-md p-2 mt-2">
              Online lze zaplatit poukaz nejvýše pro 6 osob. Pro větší skupinu nám prosím napište a domluvíme se.
            </p>
          )}
        </div>

        {people === 1 ? (
          <label className="flex items-start gap-2 text-sm rounded-md border border-gray-200 p-3">
            <input type="checkbox" className="mt-1" checked={castings > 0} onChange={(e) => setCastings(e.target.checked ? 1 : 0)} />
            <span>Přidat betonový odlitek (+{kc(course.castingPrice)})</span>
          </label>
        ) : (
          <div className="text-sm rounded-md border border-gray-200 p-3 space-y-2">
            <p>Betonové odlitky (+{course.castingPrice} Kč za kus). Kolik jich chcete?</p>
            <div className="flex items-center gap-3">
              <button type="button" aria-label="Méně odlitků" disabled={castings <= 0} onClick={() => setCastings(Math.max(0, castings - 1))} className="h-9 w-9 rounded-full border border-brand-inkSoft/50 text-lg disabled:opacity-40">−</button>
              <span className="text-lg font-semibold w-8 text-center">{Math.min(castings, people)}</span>
              <button type="button" aria-label="Více odlitků" disabled={castings >= people} onClick={() => setCastings(Math.min(people, castings + 1))} className="h-9 w-9 rounded-full border border-brand-inkSoft/50 text-lg disabled:opacity-40">+</button>
              <button type="button" onClick={() => setCastings(people)} className="text-xs underline">pro každého</button>
            </div>
          </div>
        )}

        <label className="block text-sm">
          Termín
          <select className={input} value={bookingId} onChange={(e) => setBookingId(e.target.value)}>
            <option value="">Zatím nevybírat — obdarovaný si vybere sám</option>
            {courseTerms.map((t) => (
              <option key={t.id} value={t.id}>{fmtDate(t.date)} · {t.startTime}–{t.endTime}</option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="text-sm">Jméno a příjmení<input required className={input} autoComplete="name" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} /></label>
          <label className="text-sm">Váš e-mail (pošleme na něj poukaz)<input required type="email" className={input} autoComplete="email" value={buyerEmail} onChange={(e) => setBuyerEmail(e.target.value)} /></label>
          <label className="text-sm sm:col-span-2">
            Jméno obdarovaného ve 4. pádu (nepovinné, vytiskne se na poukaz)
            <input className={input} placeholder="např. Annu Novákovou" value={recipientName} onChange={(e) => setRecipientName(e.target.value)} />
            <span className="block text-xs text-gray-500 mt-1">Na poukazu se objeví „Pro Annu Novákovou“. Při více lidech jména oddělte čárkou, např. „Annu Novákovou, Petra Dvořáka“.</span>
          </label>
        </div>
        {bookingId && (
          <div className="rounded-md border border-gray-200 bg-gray-50 p-3 space-y-3">
            <p className="text-sm font-medium">Kontakty pro případ změny termínu</p>
            <p className="text-xs text-gray-600">
              Místo je na vybraný termín rezervované hned. Kdyby bylo potřeba termín posunout nebo někoho na kurzu zastihnout, ozveme se vám.
              Obdarovanému nic neposíláme, jen když nám dáte jeho kontakt, aby se o změně dozvěděl rovnou.
            </p>
            <label className="block text-sm">
              Váš telefon (povinné)
              <input required type="tel" className={input} autoComplete="tel" value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="text-sm">
                E-mail obdarovaného (nepovinné)
                <input type="email" className={input} value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} />
              </label>
              <label className="text-sm">
                Telefon obdarovaného (nepovinné)
                <input type="tel" className={input} value={recipientPhone} onChange={(e) => setRecipientPhone(e.target.value)} />
              </label>
            </div>
            <p className="text-xs text-gray-500">Kontakt na obdarovaného můžete doplnit i později, odkaz najdete v e-mailu s poukazem.</p>
          </div>
        )}
        <label className="block text-sm">
          Vzkaz na poukaz (nepovinné)
          <input className={input} maxLength={300} value={message} onChange={(e) => setMessage(e.target.value)} />
        </label>
        <BillingFields value={billing} onChange={setBilling} />
        <div className="rounded-md border border-gray-200 p-3 space-y-2">
          {promo ? (
            <div className="flex items-center justify-between gap-3 text-sm">
              <span>
                Slevový kód <strong>{promo.code}</strong>: {promo.text}
                {!price.promoApplied && <span className="block text-xs text-brand-accentDark">U vaší objednávky je výhodnější množstevní sleva, kód se proto nepoužije a zůstane vám.</span>}
              </span>
              <button type="button" onClick={() => { setPromo(null); setPromoInput(""); }} className="text-xs underline shrink-0">Odebrat</button>
            </div>
          ) : !promoOpen ? (
            <button type="button" onClick={() => setPromoOpen(true)} className="text-sm underline">Máte slevový kód?</button>
          ) : (
            <>
              <label className="block text-sm">
                Slevový kód
                <input className={input + " uppercase"} placeholder="SLEVA-XXXX-XXXX" autoComplete="off" maxLength={40} value={promoInput} onChange={(e) => setPromoInput(e.target.value)} />
              </label>
              {promoErr && <p className="text-sm text-red-700">{promoErr}</p>}
              <button type="button" disabled={busy || !promoInput.trim()} onClick={checkPromo} className="h-9 px-4 rounded-full border border-brand-inkSoft/50 text-sm disabled:opacity-50">
                Použít kód
              </button>
            </>
          )}
        </div>
        <HeardAboutField
          value={heardAbout}
          onChange={setHeardAbout}
          otherValue={heardAboutOther}
          onOtherChange={setHeardAboutOther}
        />

        <div className="border-t border-gray-100 pt-3 text-sm space-y-1">
          <div className="flex justify-between"><span>{people} × {kc(course.pricePerPerson)}</span><span>{kc(price.courseBefore)}</span></div>
          {price.discountPercent > 0 && !price.promoApplied && (
            <div className="flex justify-between text-green-700"><span>Skupinová sleva {price.discountPercent} %</span><span>−{kc(price.courseBefore - price.courseAfter)}</span></div>
          )}
          {price.promoApplied && (
            <div className="flex justify-between text-green-700"><span>Slevový kód</span><span>−{kc(price.courseBefore - price.courseAfter)}</span></div>
          )}
          {price.castingTotal > 0 && (
            <div className="flex justify-between"><span>{Math.min(castings, people)} × betonový odlitek</span><span>{kc(price.castingTotal)}</span></div>
          )}
          <div className="flex justify-between font-semibold text-base pt-1"><span>Celkem</span><span>{kc(price.total)}</span></div>
        </div>

        {error && <p className="text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="h-10 px-5 text-sm disabled:opacity-60 btn-primary">
          {busy ? (billing.isCompany ? "Odesílám…" : "Přesměrovávám na platbu…") : billing.isCompany ? "Odeslat poptávku" : "Objednat a zaplatit " + kc(price.total)}
        </button>
        <p className="text-xs text-gray-500">Platba proběhne na zabezpečené stránce Stripe. Poukaz vám přijde e-mailem hned po zaplacení.</p>
        <p className="text-xs text-gray-500">
          Objednáním souhlasíte s{" "}
          <a href="https://ateliernapobrezi.cz/obchodni-podminky" target="_blank" rel="noopener noreferrer" className="underline">obchodními podmínkami</a>.
        </p>
      </form>
    </main>
  );
}
