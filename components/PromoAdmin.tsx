"use client";

import { useEffect, useState } from "react";

// Správa slevových promokódů (jen admin): vytvoření dávky jedinečných kódů, přehled, zrušení a tisk kupónů (4 na A4).
// Dvě záložky: Přehled kódů (výchozí; filtr Volné / Použité / Zrušené, zrušené jsou ve výchozím stavu skryté) a Vytvořit kódy.
// Kódy se nemažou, jen ruší (kvůli dohledatelnosti a aby se kód nikdy nepoužil znovu). Použitý kód zrušit nejde.

interface PromoRow {
  id: string;
  code: string;
  kind: "percent" | "fixed_price";
  value: number;
  scope: "kurz" | "poukaz" | "oboje";
  bookingId?: string;
  label?: string;
  expiresAt: string;
  status: "active" | "reserved" | "used" | "void";
  usedAt?: string;
  usedEmail?: string;
  maxPeople?: number;
  printText?: string;
}

const STATUS_LABEL: Record<PromoRow["status"], string> = { active: "volný", reserved: "rozdělaná platba", used: "použitý", void: "zrušený" };
const SCOPE_LABEL: Record<PromoRow["scope"], string> = { kurz: "kurz", poukaz: "poukaz", oboje: "kurz i poukaz" };

function fmtD(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return d + ". " + m + ". " + y;
}

export default function PromoAdmin({ onClose }: { onClose: () => void }) {
  const [rows, setRows] = useState<PromoRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState("16");
  const [maxPeople, setMaxPeople] = useState("1");
  const [kind, setKind] = useState<"percent" | "fixed_price">("percent");
  const [value, setValue] = useState("20");
  const [scope, setScope] = useState<"kurz" | "poukaz" | "oboje">("kurz");
  const [expiresOn, setExpiresOn] = useState("2027-01-31");
  const [label, setLabel] = useState("");
  const [printText, setPrintText] = useState("");
  const [created, setCreated] = useState<{ n: number; ids: string[] } | null>(null);
  const [filter, setFilter] = useState("");
  const [bookingId, setBookingId] = useState("");
  const [tab, setTab] = useState<"prehled" | "vytvorit">("prehled");
  const [show, setShow] = useState<{ free: boolean; used: boolean; void: boolean }>({ free: true, used: true, void: false });
  const [terms, setTerms] = useState<{ id: string; title: string; date: string }[]>([]);

  async function load() {
    setLoading(true);
    const r = await fetch("/api/admin/promo");
    if (r.ok) setRows(await r.json());
    else setError("Kódy se nepodařilo načíst.");
    setLoading(false);
  }
  useEffect(() => {
    load();
    // Termíny kurzů pro volitelné omezení kódu (veřejný seznam, jen budoucí).
    fetch("/api/courses")
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setTerms(Array.isArray(d) ? d.map((c: { id: string; title: string; date: string }) => ({ id: c.id, title: c.title, date: c.date })) : []))
      .catch(() => setTerms([]));
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const n = Number(count);
    // Potvrzení, ať se omylem nevytvoří desítky kódů (kódy se pak jen ruší, nemažou).
    if (!window.confirm("Vytvořit " + n + " jednorázových kódů (" + (kind === "percent" ? "sleva " + value + " %" : "kurz za " + value + " Kč") + ", platnost do " + fmtD(expiresOn) + (bookingId && scope !== "poukaz" ? ", jen na vybraný termín" : "") + ")?")) return;
    setBusy(true);
    const r = await fetch("/api/admin/promo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ count: n, kind, value: Number(value), scope, maxPeople: Number(maxPeople), expiresOn, label: label.trim() || undefined, printText: printText.trim() || undefined, bookingId: scope !== "poukaz" && bookingId ? bookingId : undefined }),
    });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) {
      setError(d.error || "Kódy se nepodařilo vytvořit.");
      return;
    }
    await load();
    setCreated({ n, ids: Array.isArray(d) ? d.map((c: { id: string }) => c.id) : [] });
    if (label.trim()) setFilter(label.trim());
    setShow({ free: true, used: true, void: false });
    setTab("prehled");
  }

  async function voidOne(id: string) {
    if (!window.confirm("Zrušit tento kód? Už se nebude dát použít.")) return;
    const r = await fetch("/api/admin/promo", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: [id] }) });
    if (!r.ok) setError("Kód se nepodařilo zrušit.");
    await load();
  }

  const labels = Array.from(new Set(rows.map((r) => r.label).filter(Boolean))) as string[];
  const inBatch = filter ? rows.filter((r) => r.label === filter) : rows;
  const isFree = (r: PromoRow) => r.status === "active" || r.status === "reserved";
  const n = { free: inBatch.filter(isFree).length, used: inBatch.filter((r) => r.status === "used").length, void: inBatch.filter((r) => r.status === "void").length };
  const shown = inBatch.filter((r) => (isFree(r) && show.free) || (r.status === "used" && show.used) || (r.status === "void" && show.void));
  const printable = inBatch.filter(isFree);

  const input = "mt-1 w-full h-9 border border-brand-inkSoft/60 rounded-md px-2 text-base sm:text-sm";
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-xl p-5 w-full max-w-3xl space-y-4 max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <p className="font-medium">Slevové kódy</p>
          <button onClick={onClose} className="text-gray-600 sm:text-gray-400 hover:text-gray-700 text-base sm:text-sm">✕</button>
        </div>
        <p className="text-sm sm:text-xs text-gray-700 sm:text-gray-500">
          Každý kód jde použít jen jednou a spotřebuje se až po zaplacení. Sleva se týká jen ceny kurzu (ne odlitků) a nesčítá se s množstevní slevou: platí výhodnější. S dárkovým poukazem se kód nespojí.
        </p>

        <div className="flex gap-1 border-b border-gray-200">
          {([["prehled", "Přehled kódů"], ["vytvorit", "Vytvořit kódy"]] as const).map(([k, t]) => (
            <button key={k} type="button" onClick={() => setTab(k)} className={"px-3 py-2 text-base sm:text-sm -mb-px border-b-2 " + (tab === k ? "border-gray-900 font-medium" : "border-transparent text-gray-700 sm:text-gray-500 hover:text-gray-800")}>
              {t}
            </button>
          ))}
        </div>

        {tab === "vytvorit" && (
        <form onSubmit={create} className="grid grid-cols-2 md:grid-cols-3 gap-3 border border-gray-200 rounded-md p-3">
          <label className="text-base sm:text-sm">Počet kódů
            <input className={input} type="number" min={1} max={200} value={count} onChange={(e) => setCount(e.target.value)} />
          </label>
          <label className="text-base sm:text-sm">Nejvýš míst na kód
            <input className={input} type="number" min={1} max={6} value={maxPeople} onChange={(e) => setMaxPeople(e.target.value)} />
          </label>
          <label className="text-base sm:text-sm">Typ slevy
            <select className={input} value={kind} onChange={(e) => { const k = e.target.value as "percent" | "fixed_price"; setKind(k); setValue(k === "percent" ? "20" : "30"); }}>
              <option value="percent">Procenta z ceny kurzu</option>
              <option value="fixed_price">Pevná cena kurzu za osobu (Kč)</option>
            </select>
          </label>
          <label className="text-base sm:text-sm">{kind === "percent" ? "Sleva (%)" : "Výsledná cena kurzu (Kč, min. 15)"}
            <input className={input} type="number" min={kind === "percent" ? 1 : 15} max={kind === "percent" ? 100 : 100000} value={value} onChange={(e) => setValue(e.target.value)} />
          </label>
          <label className="text-base sm:text-sm">Kde platí
            <select className={input} value={scope} onChange={(e) => setScope(e.target.value as "kurz" | "poukaz" | "oboje")}>
              <option value="kurz">Jen kurz</option>
              <option value="poukaz">Jen dárkový poukaz</option>
              <option value="oboje">Kurz i poukaz</option>
            </select>
          </label>
          <label className="text-base sm:text-sm">Jen na termín (nepovinné)
            <select className={input} disabled={scope === "poukaz"} value={scope === "poukaz" ? "" : bookingId} onChange={(e) => setBookingId(e.target.value)}>
              <option value="">Všechny termíny</option>
              {terms.map((t) => <option key={t.id} value={t.id}>{t.title} · {fmtD(t.date)}</option>)}
            </select>
          </label>
          <label className="text-base sm:text-sm">Platí do (včetně)
            <input className={input} type="date" value={expiresOn} onChange={(e) => setExpiresOn(e.target.value)} />
          </label>
          <label className="text-base sm:text-sm">Název dávky (pro vás)
            <input className={input} maxLength={80} placeholder="např. Firemní akce 26. 11." value={label} onChange={(e) => setLabel(e.target.value)} />
          </label>
          <label className="text-base sm:text-sm col-span-2 md:col-span-3">Text na kupónu (nepovinné, vytiskne se pod slevou)
            <input className={input} maxLength={60} placeholder="např. Pro účastníky Vánočního coworkshopu" value={printText} onChange={(e) => setPrintText(e.target.value)} />
          </label>
          <div className="col-span-2 md:col-span-3 flex items-center gap-3">
            <button disabled={busy} className="h-9 px-4 text-base sm:text-sm disabled:opacity-60 btn-primary">{busy ? "Vytvářím…" : "Vytvořit kódy"}</button>
            {error && <span className="text-base sm:text-sm text-red-700">{error}</span>}
          </div>
        </form>
        )}

        {tab === "prehled" && (<>
        {error && <p className="text-base sm:text-sm text-red-700">{error}</p>}
        {created && (
          <div className="rounded-md bg-green-50 border border-green-200 p-3 text-base sm:text-sm flex items-center justify-between gap-3 flex-wrap">
            <span>Vytvořeno {created.n} kódů.</span>
            <a className="h-8 px-3 inline-flex items-center btn-primary" target="_blank" rel="noreferrer"
              href={"/api/admin/promo/pdf?ids=" + created.ids.slice(0, 200).join(",")}>
              Vytisknout kupóny (PDF)
            </a>
          </div>
        )}
        <div className="flex items-center gap-2 flex-wrap text-base sm:text-sm">
          {([["free", "Volné", n.free], ["used", "Použité", n.used], ["void", "Zrušené", n.void]] as const).map(([k, t, c]) => (
            <button key={k} type="button" onClick={() => setShow({ ...show, [k]: !show[k] })} aria-pressed={show[k]}
              className={"h-8 px-3 rounded-full border " + (show[k] ? "border-gray-900 btn-primary" : "bg-white text-gray-600 border-gray-300")}>
              {t} ({c})
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 flex-wrap text-base sm:text-sm">
          <label className="flex items-center gap-2">Dávka:
            <select className="h-8 border border-brand-inkSoft/50 rounded-full px-2" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">Všechny</option>
              {labels.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </label>
          <span className="text-gray-700 sm:text-gray-500">Zobrazeno {shown.length} z {inBatch.length}</span>
          {printable.length > 0 && (
            <a
              className="h-8 px-3 rounded-full border border-brand-inkSoft/50 inline-flex items-center"
              target="_blank"
              rel="noreferrer"
              href={filter ? "/api/admin/promo/pdf?label=" + encodeURIComponent(filter) : "/api/admin/promo/pdf?ids=" + printable.slice(0, 200).map((r) => r.id).join(",")}
            >
              Tisk kupónů (PDF, 4 na A4)
            </a>
          )}
        </div>

        {loading && <p className="text-base sm:text-sm text-gray-600 sm:text-gray-400">Načítám…</p>}
        {!loading && shown.length === 0 && <p className="text-base sm:text-sm text-gray-600 sm:text-gray-400">{rows.length === 0 ? "Zatím žádné kódy. Vytvoříte je v záložce „Vytvořit kódy“." : "Žádné kódy neodpovídají filtru."}</p>}
        <div className="space-y-1">
          {shown.map((r) => (
            <div key={r.id} className="border-t border-gray-100 pt-1.5 text-base sm:text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className={"font-mono flex-1 " + (r.status === "void" ? "text-gray-600 sm:text-gray-400 line-through" : "")}>{r.code}</span>
                <span className={"text-right " + (r.status === "used" ? "text-gray-700 sm:text-gray-500" : r.status === "void" ? "text-gray-600 sm:text-gray-400" : "text-green-700")}>{STATUS_LABEL[r.status]}{r.usedAt ? " " + fmtD(r.usedAt) : ""}</span>
                {(r.status === "active" || r.status === "reserved") && (
                  <button onClick={() => voidOne(r.id)} className="text-sm sm:text-xs underline text-gray-700 sm:text-gray-500">Zrušit</button>
                )}
              </div>
              <div className="text-sm sm:text-xs text-gray-700 sm:text-gray-500">
                {r.kind === "percent" ? r.value + " %" : "kurz za " + r.value + " Kč"} · {SCOPE_LABEL[r.scope]} · do {fmtD(r.expiresAt)}{r.bookingId ? " · jen na termín" : ""}{r.label ? " · " + r.label : ""}{r.usedEmail ? " · použil(a) " + r.usedEmail : ""}
              </div>
            </div>
          ))}
        </div>
        </>)}
      </div>
    </div>
  );
}
