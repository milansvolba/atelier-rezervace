"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Booking,
  CourseSignup,
  PHYSICAL_RESOURCES,
  RESOURCE_LABELS,
  ResourceId,
  resourcesConflict,
} from "@/lib/types";
import {
  DAY_NAMES_MON_FIRST,
  MONTH_NAMES,
  addDays,
  addMonths,
  iso,
  monthMatrix,
  startOfWeekMon,
} from "@/lib/calendar";
import { windowsOnDate, restrictedInWindow } from "@/lib/prep";
import { VOUCHER_COURSES, COURSE_TYPE_NONE, courseTypeKey, centralCoursePrice } from "@/lib/pricing";
import { addressLine, idsLine, icoMissing } from "@/lib/invoiceFormat";
import PromoAdmin from "@/components/PromoAdmin";
import OrdersPanel from "@/components/OrdersPanel";

type ViewMode = "day" | "week" | "month" | "quarter" | "year";
type Role = "admin" | "member";

interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  membershipFree?: boolean;
}

interface AppUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  membershipStatus?: string;
  membershipFree?: boolean;
  membershipEndsAt?: string | null;
}

const MEMBERSHIP_LABEL: Record<string, string> = {
  none: "čeká na platbu",
  active: "členství zaplaceno",
  past_due: "platba selhala",
  canceled: "členství zrušeno",
};

// Typ kurzu termínu: podle něj se párují dárkové poukazy a nabídka odlitku (ne podle názvu).
// Po výběru typu se název předvyplní, pokud je prázdný nebo je to název jiného typu.
function nextTitleForType(current: string, type: string): string {
  const typeTitles: string[] = VOUCHER_COURSES.map((c) => c.title);
  const wanted = VOUCHER_COURSES.find((c) => c.key === type)?.title;
  if (!wanted) return current;
  return !current.trim() || typeTitles.includes(current.trim()) ? wanted : current;
}

function CourseTypeField({ value, onPick }: { value: string; onPick: (type: string) => void }) {
  return (
    <label className="block text-base sm:text-sm">
      Typ kurzu
      <select
        required
        className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
        value={value}
        onChange={(e) => onPick(e.target.value)}
      >
        <option value="" disabled>
          Vyberte typ kurzu
        </option>
        {VOUCHER_COURSES.map((c) => (
          <option key={c.key} value={c.key}>
            {c.title}
          </option>
        ))}
        <option value={COURSE_TYPE_NONE}>Jednorázový kurz (mimo web)</option>
      </select>
      <span className="block text-sm sm:text-xs text-gray-700 sm:text-gray-500 mt-1">
        Podle typu se k termínu nabídnou dárkové poukazy a betonový odlitek. Jednorázový kurz je vidět v objednávce kurzů, ale poukaz na něj nejde.
      </span>
    </label>
  );
}

function memberLabel(u: AppUser): string {
  if (u.membershipFree) return "člen zdarma";
  const base = MEMBERSHIP_LABEL[u.membershipStatus || "none"] || u.membershipStatus || "";
  if (u.membershipStatus === "active" && u.membershipEndsAt) {
    const d = new Date(u.membershipEndsAt);
    return base + ", končí " + d.getDate() + ". " + (d.getMonth() + 1) + ". " + d.getFullYear();
  }
  return base;
}

const DAY_START = 6;
const DAY_END = 20;

function pct(time: string) {
  const [h, m] = time.split(":").map(Number);
  const minutes = (h - DAY_START) * 60 + m;
  return Math.max(0, Math.min(100, (minutes / ((DAY_END - DAY_START) * 60)) * 100));
}

function fmt(d: Date) {
  return `${d.getDate()}. ${d.getMonth() + 1}.`;
}

function fmtFull(d: Date) {
  return `${d.getDate()}. ${MONTH_NAMES[d.getMonth()].toLowerCase()} ${d.getFullYear()}`;
}

const RESOURCE_OPTIONS: { value: ResourceId; label: string }[] = [
  { value: "okno1", label: "Okno 1" },
  { value: "stul1", label: "Stůl s monitorem" },
  { value: "stul2", label: "Stůl 2" },
  { value: "bar", label: "Bar" },
  { value: "pingpong", label: "Pingpongový stůl" },
  { value: "klubovna", label: "Klubovna (celá)" },
  { value: "atelier", label: "Celý ateliér / kurz" },
];

// Rychlé dvouhodinové bloky pro pingpong / krátké rezervace — ať nikdo
// pokaždé nemusí ručně vypisovat čas.
function twoHourBlocks() {
  const blocks: { start: string; end: string }[] = [];
  for (let h = DAY_START; h < DAY_END; h += 2) {
    blocks.push({ start: `${String(h).padStart(2, "0")}:00`, end: `${String(h + 2).padStart(2, "0")}:00` });
  }
  return blocks;
}

// Popisek aktuálního rozsahu — vždy viditelný, ať je jasné, na co se člověk dívá.
function rangeLabel(view: ViewMode, anchor: Date): string {
  if (view === "day") return fmtFull(anchor);
  if (view === "week") {
    const mon = startOfWeekMon(anchor);
    const sun = addDays(mon, 6);
    const sameMonth = mon.getMonth() === sun.getMonth();
    const left = sameMonth ? `${mon.getDate()}.` : fmt(mon);
    return `${left} – ${fmt(sun)} ${sun.getFullYear()}`;
  }
  if (view === "month") return `${MONTH_NAMES[anchor.getMonth()]} ${anchor.getFullYear()}`;
  if (view === "quarter") {
    const q = Math.floor(anchor.getMonth() / 3);
    const first = q * 3;
    return `${q + 1}. kvartál ${anchor.getFullYear()} (${MONTH_NAMES[first]}–${MONTH_NAMES[first + 2]})`;
  }
  return `Rok ${anchor.getFullYear()}`;
}

function shiftAnchor(view: ViewMode, anchor: Date, dir: 1 | -1): Date {
  if (view === "day") return addDays(anchor, dir);
  if (view === "week") return addDays(anchor, dir * 7);
  if (view === "month") return addMonths(anchor, dir);
  if (view === "quarter") return addMonths(anchor, dir * 3);
  return new Date(anchor.getFullYear() + dir, anchor.getMonth(), 1);
}

// Zjistí "efektivní" stav místa v daný den — including nepřímé blokace
// (např. Okno 1 je obsazené, protože je pronajatý pingpong nebo klubovna).
type Effective =
  | { kind: "confirmed"; items: Booking[] }
  | { kind: "blocked"; by: Booking }
  | { kind: "pending"; items: Booking[] }
  | { kind: "free" };

function effectiveStatus(resource: ResourceId, dateISO: string, bookings: Booking[]): Effective {
  const day = bookings.filter((b) => b.date === dateISO);
  const direct = day.filter((b) => b.resource === resource && b.status === "confirmed");
  if (direct.length) return { kind: "confirmed", items: direct };
  const blocking = day.find(
    (b) => b.status === "confirmed" && b.resource !== resource && resourcesConflict(resource, b.resource)
  );
  if (blocking) return { kind: "blocked", by: blocking };
  const pending = day.filter((b) => b.resource === resource && b.status === "pending");
  if (pending.length) return { kind: "pending", items: pending };
  return { kind: "free" };
}

function cellClasses(kind: Effective["kind"]) {
  switch (kind) {
    case "confirmed":
      return "bg-cal-taken text-brand-ink";
    case "blocked":
      return "bg-cal-prep text-gray-700 sm:text-gray-500";
    case "pending":
      return "bg-cal-pending text-cal-pendingInk";
    default:
      return "bg-cal-free text-brand-sea";
  }
}

// Krátké potvrzení akce pro admina (zobrazí ho AdminDashboard dole na obrazovce).
function toast(message: string) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("admin-toast", { detail: message }));
}

export default function AdminPage() {
  const [session, setSession] = useState<SessionUser | null | undefined>(undefined);

  async function load() {
    const res = await fetch("/api/auth/me");
    const data = await res.json();
    setSession(data.user);
  }

  useEffect(() => {
    load();
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setSession(null);
  }

  if (session === undefined) {
    return <main className="max-w-sm mx-auto mt-12 text-base sm:text-sm text-gray-600 sm:text-gray-400">Načítám…</main>;
  }

  if (!session) {
    return <LoginForm />;
  }

  return <AdminDashboard session={session} onLogout={logout} />;
}

// Přihlášení bez hesla — magic link poslaný e-mailem (funguje jen pro účty,
// které existují v tabulce users; nové členy zakládá admin ručně).
function LoginForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const chyba = params.get("chyba");
    if (chyba === "neplatny_odkaz") setError("Odkaz už není platný — vyžádejte si nový.");
    else if (chyba === "ucet_nenalezen") setError("Tenhle účet v systému nemáme.");
    else if (chyba === "chybi_token") setError("Odkaz je neúplný — vyžádejte si nový.");
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      const res = await fetch("/api/auth/request-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setSent(true);
      } else {
        // Chyba serveru nemusí vrátit JSON; formulář se v každém případě vrátí do výchozího stavu.
        const data = await res.json().catch(() => null);
        setError((data && data.error) || "Odkaz se nepodařilo odeslat. Zkuste to prosím za chvíli znovu.");
      }
    } catch {
      setError("Odkaz se nepodařilo odeslat. Zkontrolujte připojení a zkuste to znovu.");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <main className="max-w-sm mx-auto mt-12">
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-2">
          <p className="font-medium">Zkontrolujte e-mail</p>
          <p className="text-base sm:text-sm text-gray-700 sm:text-gray-500">
            Pokud je <strong>{email}</strong> u nás veden, poslali jsme na něj přihlašovací odkaz. Klikněte na něj — platí 15 minut.
          </p>
          <p className="text-sm sm:text-xs text-gray-700 sm:text-gray-500">
            Nepřišel? Podívejte se do nevyžádané pošty, nebo se ozvěte Milanovi nebo Petrovi.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-sm mx-auto mt-12">
      <form onSubmit={submit} className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
        <p className="font-medium">Přihlášení</p>
        <p className="text-sm sm:text-xs text-gray-700 sm:text-gray-500">Zadejte e-mail, na který máte založený účet — pošleme vám přihlašovací odkaz.</p>
        <input
          type="email"
          required
          autoFocus
          className="w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
          placeholder="vas@email.cz"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {error && <p className="text-base sm:text-sm text-red-600">{error}</p>}
        <button disabled={sending} className="h-10 px-4 text-base sm:text-sm disabled:opacity-50 btn-primary">
          {sending ? "Odesílám…" : "Poslat přihlašovací odkaz"}
        </button>
      </form>
    </main>
  );
}

// Rychlé vytvoření rezervace z modálu — nepřepíná na celý denní pohled.
function QuickAddModal({
  resource,
  date,
  members,
  isAdmin,
  memberName,
  memberEmail,
  onClose,
  onSaved,
  onOpenDay,
}: {
  resource: ResourceId;
  date: string;
  members: AppUser[];
  isAdmin: boolean;
  memberName: string;
  memberEmail: string;
  onClose: () => void;
  onSaved: () => void;
  onOpenDay: () => void;
}) {
  const [form, setForm] = useState({
    resource,
    startTime: "09:00",
    endTime: "11:00",
    title: isAdmin ? "" : memberName,
    requesterContact: "",
    category: "pronajem" as "pronajem" | "kurz",
    capacity: "",
    price: "",
    courseType: "",
  });
  // Člen (ne admin) nevyplňuje jméno ani kontakt: jméno bere z účtu, e-mail jen na požádání.
  const [wantEmail, setWantEmail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [matchedMemberId, setMatchedMemberId] = useState<string | null>(null);
  const showQuickBlocks = form.resource === "pingpong" || form.resource === "klubovna";

  function onTitleChange(value: string) {
    const match = members.find((m) => m.name.toLowerCase() === value.trim().toLowerCase());
    setMatchedMemberId(match ? match.id : null);
    setForm((f) => ({
      ...f,
      title: value,
      requesterContact: match && !f.requesterContact ? match.email : f.requesterContact,
    }));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        requesterContact: isAdmin ? form.requesterContact : wantEmail ? memberEmail : "",
        date,
        memberUserId: matchedMemberId,
      }),
    });
    setSaving(false);
    if (res.ok) {
      onSaved();
      onClose();
    } else {
      const data = await res.json();
      setError(data.error || "Nepodařilo se uložit.");
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <form onSubmit={save} className="bg-white rounded-xl p-5 w-full max-w-sm space-y-3">
        <div className="flex items-center justify-between">
          <p className="font-medium">
            Nová rezervace · {fmt(new Date(date))}
          </p>
          <button type="button" onClick={onClose} className="text-gray-600 sm:text-gray-400 hover:text-gray-700 text-base sm:text-sm">
            ✕
          </button>
        </div>

        <label className="block text-base sm:text-sm">
          Místo
          <select
            className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
            value={form.resource}
            onChange={(e) => setForm((f) => ({ ...f, resource: e.target.value as ResourceId }))}
          >
            {RESOURCE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        {isAdmin && (
          <>
        <label className="block text-base sm:text-sm">
          Kategorie
          <select
            className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as "pronajem" | "kurz" }))}
          >
            <option value="pronajem">Pronájem</option>
            <option value="kurz">Kurz</option>
          </select>
        </label>
            {form.category === "kurz" && (
              <CourseTypeField
                value={form.courseType}
                onPick={(t) => setForm((f) => ({ ...f, courseType: t, title: nextTitleForType(f.title, t) }))}
              />
            )}

        <label className="block text-base sm:text-sm">
          Kdo / co
          <input
            required
            autoFocus
            list="quickadd-member-suggestions"
            className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
            value={form.title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Jméno nebo název akce"
          />
          <datalist id="quickadd-member-suggestions">
            {members.map((m) => (
              <option key={m.id} value={m.name} />
            ))}
          </datalist>
        </label>
          </>
        )}

        <div className="grid grid-cols-2 gap-3">
          <label className="text-base sm:text-sm">
            Od
            <input
              type="time"
              className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
              value={form.startTime}
              onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
            />
          </label>
          <label className="text-base sm:text-sm">
            Do
            <input
              type="time"
              className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
              value={form.endTime}
              onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
            />
          </label>
        </div>

        {showQuickBlocks && (
          <div className="flex flex-wrap gap-2">
            {twoHourBlocks().map((b) => (
              <button
                type="button"
                key={b.start}
                onClick={() => setForm((f) => ({ ...f, startTime: b.start, endTime: b.end }))}
                className={`h-8 px-2.5 rounded-md border text-sm sm:text-xs ${
                  form.startTime === b.start && form.endTime === b.end
                    ? "border-gray-800 font-medium"
                    : "border-gray-300 text-gray-700 sm:text-gray-500"
                }`}
              >
                {b.start}–{b.end}
              </button>
            ))}
          </div>
        )}

        {form.category === "kurz" && (
          <div className="grid grid-cols-2 gap-3">
            <label className="text-base sm:text-sm">
              Kapacita
              <input
                type="number"
                min={1}
                className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                value={form.capacity}
                onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
                placeholder="např. 8"
              />
            </label>
            <label className="text-base sm:text-sm">
              Cena (Kč/os.)
              <input
                type="number"
                min={0}
                className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                value={centralCoursePrice(form.courseType) ?? form.price}
                    disabled={centralCoursePrice(form.courseType) !== null}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                placeholder="nepovinné"
              />
            </label>
          </div>
        )}

        {isAdmin ? (
        <label className="block text-base sm:text-sm">
          Kontakt (pro upozornění, nepovinné)
          <input
            className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
            value={form.requesterContact}
            onChange={(e) => setForm((f) => ({ ...f, requesterContact: e.target.value }))}
            placeholder="e-mail nebo telefon"
          />
        </label>
        ) : (
          <label className="flex items-center gap-2 text-base sm:text-sm">
            <input type="checkbox" checked={wantEmail} onChange={(e) => setWantEmail(e.target.checked)} />
            Chci e-mailem potvrzení o změně nebo zrušení
          </label>
        )}

        {error && <p className="text-base sm:text-sm text-red-600">{error}</p>}

        <div className="flex items-center justify-between pt-1">
          <button type="button" onClick={onOpenDay} className="text-sm sm:text-xs text-gray-700 sm:text-gray-500 hover:text-gray-800">
            Zobrazit celý den →
          </button>
          <button disabled={saving} className="h-10 px-4 text-base sm:text-sm disabled:opacity-50 btn-primary">
            {saving ? "Ukládám…" : "Zapsat rezervaci"}
          </button>
        </div>
      </form>
    </div>
  );
}

// Výběr konkrétní rezervace, když je v jedné buňce kalendáře (místo + den)
// víc potvrzených termínů najednou — klik na buňku pak nabídne tenhle výběr
// místo rovnou detailu, ať se dá dostat ke Smazat/Změnit i pro překrývající se termíny.
function BookingPickerModal({
  items,
  onClose,
  onPick,
}: {
  items: Booking[];
  onClose: () => void;
  onPick: (b: Booking) => void;
}) {
  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-xl p-5 w-full max-w-sm space-y-3">
        <div className="flex items-center justify-between">
          <p className="font-medium">Vyberte termín</p>
          <button onClick={onClose} className="text-gray-600 sm:text-gray-400 hover:text-gray-700 text-base sm:text-sm">
            ✕
          </button>
        </div>
        <div className="space-y-2">
          {items.map((b) => (
            <button
              key={b.id}
              onClick={() => onPick(b)}
              className="w-full text-left text-base sm:text-sm border border-gray-200 rounded-md px-3 py-2 hover:bg-gray-50"
            >
              {b.startTime}–{b.endTime} · {b.title}
              {b.category === "kurz" && (
                <span className="ml-2 text-sm sm:text-xs bg-brand-accentSoft/60 text-brand-accentDark px-1.5 py-0.5 rounded">Kurz</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Detail existující rezervace — náhled, úprava, nebo smazání, s volitelným
// upozorněním rezervisty e-mailem (pokud u rezervace máme kontakt). Server hlídá,
// že člen smí takhle sahat jen na vlastní rezervace — admin na cokoli.
// Účastníci kurzu s možností storna (a vratky přes Stripe) — jen v detailu termínu kurzu pro admina.
function CourseParticipants({ bookingId }: { bookingId: string }) {
  const [list, setList] = useState<CourseSignup[]>([]);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [info, setInfo] = useState<{ paid: boolean; amountCzk: number; refundedCzk: number; refundable: number; percent: number; suggested: number } | null>(null);
  const [refund, setRefund] = useState("0");
  const [notify, setNotify] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/signups");
    if (res.ok) {
      const all = (await res.json()) as CourseSignup[];
      setList(all.filter((s) => s.bookingId === bookingId && s.status === "confirmed"));
    }
  }
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingId]);

  async function openCancel(s: CourseSignup) {
    setCancelId(s.id);
    setInfo(null);
    setMsg(null);
    const res = await fetch(`/api/signups/${s.id}/cancel`);
    if (res.ok) {
      const d = await res.json();
      setInfo(d);
      setRefund(String(d.suggested));
      setNotify(s.contact.includes("@") || (s.notifyEmail ?? "").includes("@"));
    } else {
      setMsg("Nepodařilo se načíst údaje o platbě.");
    }
  }

  async function confirmCancel() {
    if (!cancelId) return;
    setBusy(true);
    setMsg(null);
    const res = await fetch(`/api/signups/${cancelId}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refundCzk: Number(refund) || 0, notify }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) {
      setMsg(data.refunded > 0 ? `Přihláška stornována, vráceno ${data.refunded} Kč.` : "Přihláška stornována, místa uvolněna.");
      setCancelId(null);
      load();
    } else {
      setMsg(data.error || "Storno se nepodařilo.");
    }
  }

  if (list.length === 0 && !msg) return null;
  return (
    <div className="pt-2 border-t border-gray-200 mt-2">
      <p className="text-gray-700 sm:text-gray-500 mb-1">Účastníci (potvrzení)</p>
      {list.map((s) => (
        <div key={s.id} className="py-1">
          <div className="flex items-center justify-between gap-2">
            <span>
              {s.name} · {s.people} os. · <span className="text-gray-700 sm:text-gray-500">{s.contact}</span>
              {s.phone && <span className="text-gray-700 sm:text-gray-500"> · tel. {s.phone}</span>}
              {s.notifyEmail && <span className="text-gray-700 sm:text-gray-500"> · obdarovaný: {s.notifyEmail}</span>}
            </span>
            {cancelId !== s.id && (
              <button onClick={() => openCancel(s)} className="h-7 px-2 rounded-full border border-red-300 text-red-700 text-sm sm:text-xs shrink-0">
                Stornovat
              </button>
            )}
          </div>
          {cancelId === s.id && (
            <div className="mt-2 rounded-md bg-gray-50 border border-gray-200 p-3 space-y-2">
              {!info ? (
                <p className="text-gray-700 sm:text-gray-500">Načítám…</p>
              ) : (
                <>
                  {info.paid ? (
                    <>
                      <p>
                        Zaplaceno online: <strong>{info.amountCzk} Kč</strong>
                        {info.refundedCzk > 0 ? ` (již vráceno ${info.refundedCzk} Kč)` : ""}. Navržená vratka podle pravidla ({info.percent} %): {info.suggested} Kč.
                      </p>
                      <label className="block text-base sm:text-sm">
                        Vrátit (Kč, 0 = bez vratky, max {info.refundable})
                        <input type="number" min={0} max={info.refundable} value={refund} onChange={(e) => setRefund(e.target.value)} className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2" />
                      </label>
                    </>
                  ) : (
                    <p>Přihláška nemá online platbu — vratka se neodesílá, jen se uvolní místa.</p>
                  )}
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} disabled={!(s.contact.includes("@") || (s.notifyEmail ?? "").includes("@"))} />
                    Poslat účastníkovi e-mail o stornu
                  </label>
                  <div className="flex justify-end gap-2">
                    <button onClick={() => setCancelId(null)} className="h-9 px-3 rounded-full border border-brand-inkSoft/50 text-base sm:text-sm">
                      Zpět
                    </button>
                    <button onClick={confirmCancel} disabled={busy} className="h-9 px-3 rounded-full bg-red-600 text-white text-base sm:text-sm disabled:opacity-50">
                      {busy ? "Ruším…" : "Potvrdit storno"}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      ))}
      {msg && <p className="mt-1 text-base sm:text-sm text-gray-700">{msg}</p>}
    </div>
  );
}

function BookingDetailModal({
  booking,
  onClose,
  onSaved,
}: {
  booking: Booking;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [mode, setMode] = useState<"view" | "edit" | "delete">("view");
  const [form, setForm] = useState({
    resource: booking.resource,
    date: booking.date,
    startTime: booking.startTime,
    endTime: booking.endTime,
    title: booking.title,
    requesterContact: booking.requesterContact || "",
    category: (booking.category || "pronajem") as "pronajem" | "kurz",
    capacity: booking.capacity ? String(booking.capacity) : "",
    price: booking.price ? String(booking.price) : "",
    courseType: booking.category === "kurz" ? courseTypeKey(booking) : "",
  });
  const [notify, setNotify] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // Firemní akce: neukazuje se na veřejných /kurzy a nejde se na ni veřejně přihlásit ani platit.
  const [corporate, setCorporate] = useState(false);
  useEffect(() => {
    if (booking.category !== "kurz") return;
    fetch(`/api/bookings/${booking.id}/corporate`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setCorporate(!!d.corporate);
      })
      .catch(() => {});
  }, [booking.id, booking.category]);
  async function changeCorporate(value: boolean) {
    setCorporate(value);
    const res = await fetch(`/api/bookings/${booking.id}/corporate`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ corporate: value }),
    });
    if (res.ok) {
      toast(value ? "Akce je skrytá na veřejných Kurzech." : "Akce je zase veřejná na Kurzech.");
    } else {
      setCorporate(!value);
      setError("Nepodařilo se změnit příznak firemní akce.");
    }
  }
  const showQuickBlocks = form.resource === "pingpong" || form.resource === "klubovna";
  const [pendingList, setPendingList] = useState<null | { action: "edit" | "delete"; list: { name: string; contact: string; phone: string | null; people: number }[] }>(null);
  const isCourseBooking = booking.category === "kurz";
  // U kurzu se informují i přihlášení účastníci (e-mail obdarovaného, jinak kupujícího), takže se dá zaškrtnout i bez kontaktu u rezervace.
  const hasContact = isCourseBooking || !!(booking.requesterContact || form.requesterContact);

  async function saveEdit(e: React.FormEvent, confirmPending = false) {
    e.preventDefault();
    setError(null);
    setPendingList(null);
    setSaving(true);
    const res = await fetch(`/api/bookings/${booking.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, courseType: form.category === "kurz" ? form.courseType : "", notify, confirmPending }),
    });
    setSaving(false);
    if (res.ok) {
      onSaved();
      onClose();
    } else {
      const data = await res.json();
      if (data.code === "pending_signups") {
        setPendingList({ action: "edit", list: data.pending });
        return;
      }
      setError(data.error || "Nepodařilo se uložit.");
    }
  }

  async function confirmDelete(confirmPending = false) {
    setError(null);
    setPendingList(null);
    setSaving(true);
    const res = await fetch(`/api/bookings/${booking.id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notify, confirmPending }),
    });
    setSaving(false);
    if (res.ok) {
      onSaved();
      onClose();
    } else {
      const data = await res.json();
      if (data.code === "pending_signups") {
        setPendingList({ action: "delete", list: data.pending });
        return;
      }
      setError(data.error || "Nepodařilo se smazat.");
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-xl p-5 w-full max-w-sm space-y-3">
        <div className="flex items-center justify-between">
          <p className="font-medium">
            {mode === "view" ? "Detail rezervace" : mode === "edit" ? (isCourseBooking ? "Změnit kurz" : "Změnit rezervaci") : isCourseBooking ? "Smazat kurz" : "Smazat rezervaci"}
          </p>
          <button onClick={onClose} className="text-gray-600 sm:text-gray-400 hover:text-gray-700 text-base sm:text-sm">
            ✕
          </button>
        </div>

        {pendingList && (
          <div className="rounded-md border border-brand-accent/60 bg-brand-accentSoft/30 p-3 text-base sm:text-sm space-y-2">
            <p className="font-medium">Na tomto termínu čekají přihlášky ke schválení</p>
            <ul className="list-disc pl-5">
              {pendingList.list.map((p, i) => (
                <li key={i}>
                  {p.name} ({p.people} os.) · {p.phone ? "tel. " + p.phone : p.contact}
                </li>
              ))}
            </ul>
            <p className="text-gray-700">
              Nejdřív je v seznamu přihlášek přijměte nebo odmítněte. E-mail o {pendingList.action === "delete" ? "zrušení" : "změně"} dostanou jen potvrzení účastníci. Čekajícím zavolejte sami.
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setPendingList(null)} className="h-9 px-3 rounded-full border border-brand-inkSoft/50 bg-white">
                Zpět
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={(e) => (pendingList.action === "delete" ? confirmDelete(true) : saveEdit(e as unknown as React.FormEvent, true))}
                className="h-9 px-3 disabled:opacity-60 btn-primary"
              >
                Zavolám jim, pokračovat
              </button>
            </div>
          </div>
        )}

        {mode === "view" && (
          <>
            <div className="text-base sm:text-sm space-y-1">
              <p>
                <span className="text-gray-700 sm:text-gray-500">Kde:</span> {RESOURCE_LABELS[booking.resource]}
                {booking.category === "kurz" && (
                  <span className="ml-2 text-sm sm:text-xs bg-brand-accentSoft/60 text-brand-accentDark px-1.5 py-0.5 rounded">Kurz</span>
                )}
              </p>
              <p>
                <span className="text-gray-700 sm:text-gray-500">Kdy:</span> {fmt(new Date(booking.date))} {booking.startTime}–{booking.endTime}
              </p>
              <p>
                <span className="text-gray-700 sm:text-gray-500">Kdo:</span> {booking.title}
              </p>
              <p>
                <span className="text-gray-700 sm:text-gray-500">Kontakt:</span> {booking.requesterContact || "— (nezadán)"}
              </p>
              {booking.category === "kurz" && (
                <label className="flex items-center gap-2 pt-1">
                  <input type="checkbox" checked={corporate} onChange={(e) => changeCorporate(e.target.checked)} />
                  Firemní akce (skrýt na veřejných Kurzech, bez veřejné přihlášky)
                </label>
              )}
              {booking.category === "kurz" && <CourseParticipants bookingId={booking.id} />}
            </div>
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setMode("delete")}
                className="h-9 px-3 rounded-md border border-red-200 text-red-600 text-base sm:text-sm"
              >
                {isCourseBooking ? "Smazat kurz" : "Smazat rezervaci"}
              </button>
              <button onClick={() => setMode("edit")} className="h-9 px-3 text-base sm:text-sm btn-primary">
                {isCourseBooking ? "Změnit kurz" : "Změnit rezervaci"}
              </button>
            </div>
          </>
        )}

        {mode === "edit" && (
          <form onSubmit={(e) => saveEdit(e)} className="space-y-3">
            <label className="block text-base sm:text-sm">
              Místo
              <select
                className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                value={form.resource}
                onChange={(e) => setForm((f) => ({ ...f, resource: e.target.value as ResourceId }))}
              >
                {RESOURCE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-base sm:text-sm">
              Kategorie
              <select
                className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as "pronajem" | "kurz" }))}
              >
                <option value="pronajem">Pronájem</option>
                <option value="kurz">Kurz</option>
              </select>
            </label>
            {form.category === "kurz" && (
              <CourseTypeField
                value={form.courseType}
                onPick={(t) => setForm((f) => ({ ...f, courseType: t, title: nextTitleForType(f.title, t) }))}
              />
            )}
            <label className="block text-base sm:text-sm">
              Kdo / co
              <input
                required
                className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              />
            </label>
            {form.category === "kurz" && (
              <label className="flex items-center gap-2 text-base sm:text-sm">
                <input type="checkbox" checked={corporate} onChange={(e) => changeCorporate(e.target.checked)} />
                Firemní akce (skrýt na veřejných Kurzech)
              </label>
            )}
            {form.category === "kurz" && (
              <div className="grid grid-cols-2 gap-3">
                <label className="text-base sm:text-sm">
                  Kapacita
                  <input
                    type="number"
                    min={1}
                    className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                    value={form.capacity}
                    onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
                  />
                </label>
                <label className="text-base sm:text-sm">
                  Cena (Kč/os.)
                  <input
                    type="number"
                    min={0}
                    className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                    value={centralCoursePrice(form.courseType) ?? form.price}
                    disabled={centralCoursePrice(form.courseType) !== null}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                  />
                </label>
              </div>
            )}
            <div className="grid grid-cols-3 gap-3">
              <label className="text-base sm:text-sm">
                Datum
                <input
                  type="date"
                  className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                  value={form.date}
                  onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                />
              </label>
              <label className="text-base sm:text-sm">
                Od
                <input
                  type="time"
                  className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                  value={form.startTime}
                  onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
                />
              </label>
              <label className="text-base sm:text-sm">
                Do
                <input
                  type="time"
                  className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                  value={form.endTime}
                  onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
                />
              </label>
            </div>
            {showQuickBlocks && (
              <div className="flex flex-wrap gap-2">
                {twoHourBlocks().map((b) => (
                  <button
                    type="button"
                    key={b.start}
                    onClick={() => setForm((f) => ({ ...f, startTime: b.start, endTime: b.end }))}
                    className={`h-8 px-2.5 rounded-md border text-sm sm:text-xs ${
                      form.startTime === b.start && form.endTime === b.end
                        ? "border-gray-800 font-medium"
                        : "border-gray-300 text-gray-700 sm:text-gray-500"
                    }`}
                  >
                    {b.start}–{b.end}
                  </button>
                ))}
              </div>
            )}
            <label className="block text-base sm:text-sm">
              Kontakt (pro upozornění, nepovinné)
              <input
                className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                value={form.requesterContact}
                onChange={(e) => setForm((f) => ({ ...f, requesterContact: e.target.value }))}
                placeholder="e-mail nebo telefon"
              />
            </label>
            <label className="flex items-center gap-2 text-base sm:text-sm">
              <input
                type="checkbox"
                disabled={!hasContact}
                checked={notify}
                onChange={(e) => setNotify(e.target.checked)}
              />
              {isCourseBooking ? "Informovat přihlášené o změně termínu (e-mail dostane obdarovaný, jinak kupující)" : "Informovat rezervistu o změně termínu"}
              {!hasContact && <span className="text-sm sm:text-xs text-gray-600 sm:text-gray-400">(chybí kontakt)</span>}
            </label>
            {error && <p className="text-base sm:text-sm text-red-600">{error}</p>}
            <div className="flex items-center justify-between pt-1">
              <button type="button" onClick={() => setMode("view")} className="text-sm sm:text-xs text-gray-700 sm:text-gray-500 hover:text-gray-800">
                ← Zpět
              </button>
              <button disabled={saving} className="h-10 px-4 text-base sm:text-sm disabled:opacity-50 btn-primary">
                {saving ? "Ukládám…" : "Uložit změny"}
              </button>
            </div>
          </form>
        )}

        {mode === "delete" && (
          <div className="space-y-3">
            <p className="text-base sm:text-sm text-gray-600">
              Opravdu smazat {isCourseBooking ? "kurz" : "rezervaci"} „{booking.title}" ({fmt(new Date(booking.date))} {booking.startTime}–{booking.endTime})?
            </p>
            <label className="flex items-center gap-2 text-base sm:text-sm">
              <input
                type="checkbox"
                disabled={!hasContact}
                checked={notify}
                onChange={(e) => setNotify(e.target.checked)}
              />
              {isCourseBooking ? "Informovat přihlášené o zrušení termínu (vratky řešte u každé přihlášky zvlášť)" : "Informovat rezervistu o zrušení"}
              {!hasContact && <span className="text-sm sm:text-xs text-gray-600 sm:text-gray-400">(chybí kontakt)</span>}
            </label>
            {error && <p className="text-base sm:text-sm text-red-600">{error}</p>}
            <div className="flex items-center justify-between pt-1">
              <button type="button" onClick={() => setMode("view")} className="text-sm sm:text-xs text-gray-700 sm:text-gray-500 hover:text-gray-800">
                ← Zpět
              </button>
              <button
                onClick={() => confirmDelete()}
                disabled={saving}
                className="h-10 px-4 rounded-full bg-red-600 text-white text-base sm:text-sm disabled:opacity-50"
              >
                {saving ? "Mažu…" : isCourseBooking ? "Potvrdit smazání kurzu" : "Potvrdit smazání"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Správa účtů (jen admin) — ruční přidání/odebrání jmenných účtů.
function MembersPanel({ onClose }: { onClose: () => void }) {
  const [list, setList] = useState<AppUser[]>([]);
  const [form, setForm] = useState<{ name: string; email: string; role: Role; free: boolean }>({
    name: "",
    email: "",
    role: "member",
    free: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  type MemberRequest = { id: string; name: string; email: string; phone: string | null; message: string | null; createdAt: string };
  const [requests, setRequests] = useState<MemberRequest[]>([]);
  const [busyRequest, setBusyRequest] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/users");
    if (res.ok) setList(await res.json());
    const rq = await fetch("/api/admin/membership-requests");
    if (rq.ok) setRequests(await rq.json());
  }

  async function decideRequest(r: MemberRequest, action: "approve" | "reject") {
    if (action === "reject" && !confirm("Opravdu zamítnout žádost od " + r.name + "?")) return;
    setError(null);
    setBusyRequest(r.id);
    const res = await fetch(`/api/admin/membership-requests/${r.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    setBusyRequest(null);
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      if (action === "reject") toast("Žádost zamítnuta.");
      else if (data.welcomeEmailSent) toast("Nový člen je v klubu a e-mail s platbou mu odešel.");
      else setError("Člen je založený, ale e-mail se nepodařilo odeslat. Zkontrolujte přehled e-mailů.");
      load();
    } else {
      setError(data.error || "Nepodařilo se vyřídit žádost.");
      load();
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addUser(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) {
      const created = await res.json().catch(() => ({}));
      const who = form.name;
      setForm({ name: "", email: "", role: "member", free: false });
      if (created.welcomeEmailSent) toast(form.role === "member" ? "Nový člen " + who + " je v klubu a dostal potvrzení e-mailem." : "Účet přidán, e-mail s přístupem odešel.");
      else setError("Účet je přidaný, ale e-mail se nepodařilo odeslat. Zkontrolujte přehled e-mailů.");
      load();
    } else {
      const data = await res.json();
      setError(data.error || "Nepodařilo se přidat.");
    }
  }

  async function toggleFree(u: AppUser) {
    setError(null);
    const res = await fetch(`/api/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ free: !u.membershipFree }),
    });
    if (res.ok) {
      toast(u.membershipFree ? "Členství zdarma zrušeno." : "Členství zdarma nastaveno.");
      load();
    } else {
      setError("Nepodařilo se změnit členství zdarma.");
    }
  }

  async function removeUser(id: string) {
    if (!confirm("Opravdu odebrat tento účet?")) return;
    setError(null);
    const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
    if (res.ok) {
      load();
    } else {
      const data = await res.json();
      setError(data.error || "Nepodařilo se odebrat.");
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
    <div className="bg-white rounded-xl p-5 w-full max-w-md space-y-4 max-h-[85vh] overflow-y-auto">
      <div className="flex items-center justify-between">
        <p className="font-medium">Účty</p>
        <button onClick={onClose} className="text-gray-600 sm:text-gray-400 hover:text-gray-700 text-base sm:text-sm">✕</button>
      </div>
      {requests.length > 0 && (
        <div className="space-y-2 rounded-md border border-brand-accent/60 bg-brand-accentSoft/30 p-3">
          <p className="text-base sm:text-sm font-medium">Žádosti o členství ({requests.length})</p>
          {requests.map((r) => (
            <div key={r.id} className="text-base sm:text-sm border-t border-brand-accent/60 pt-2 first:border-t-0 first:pt-0">
              <p>
                {r.name} · {r.email}
                {r.phone ? " · " + r.phone : ""}
              </p>
              {r.message && <p className="text-gray-600 whitespace-pre-wrap">{r.message}</p>}
              <div className="flex gap-2 mt-1">
                <button
                  disabled={busyRequest === r.id}
                  onClick={() => decideRequest(r, "approve")}
                  className="h-8 px-3 text-sm sm:text-xs disabled:opacity-50 btn-primary"
                >
                  {busyRequest === r.id ? "Schvaluji…" : "Schválit a poslat platbu"}
                </button>
                <button
                  disabled={busyRequest === r.id}
                  onClick={() => decideRequest(r, "reject")}
                  className="h-8 px-3 rounded-full border border-brand-inkSoft/50 text-sm sm:text-xs hover:bg-white disabled:opacity-50"
                >
                  Zamítnout
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {list.length > 0 && (
        <div className="space-y-2">
          {list.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between text-base sm:text-sm border-t border-gray-100 pt-2 first:border-t-0 first:pt-0"
            >
              <span>
                {u.name} · {u.email} · <span className="text-gray-600 sm:text-gray-400">{u.role === "admin" ? "admin" : "člen"}</span>{u.role === "member" && (
                  <span className="text-gray-600 sm:text-gray-400"> · {memberLabel(u)}</span>
                )}
              </span>
              <div className="flex items-center gap-3 shrink-0">
                {u.role === "member" && (
                  <button onClick={() => toggleFree(u)} className="text-sm sm:text-xs text-gray-700 sm:text-gray-500 hover:text-gray-800">
                    {u.membershipFree ? "Zrušit zdarma" : "Nastavit zdarma"}
                  </button>
                )}
                <button onClick={() => removeUser(u.id)} className="text-sm sm:text-xs text-red-500 hover:text-red-700">
                  Odebrat
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <form onSubmit={addUser} className="flex flex-wrap items-end gap-2 pt-2 border-t border-gray-100">
        <label className="text-sm sm:text-xs">
          Jméno
          <input
            required
            className="mt-1 h-9 w-32 border border-brand-inkSoft/50 rounded-full px-2 text-base sm:text-sm block"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
        </label>
        <label className="text-sm sm:text-xs">
          E-mail
          <input
            required
            type="email"
            className="mt-1 h-9 w-48 border border-brand-inkSoft/50 rounded-full px-2 text-base sm:text-sm block"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          />
        </label>
        <label className="text-sm sm:text-xs">
          Role
          <select
            className="mt-1 h-9 border border-brand-inkSoft/50 rounded-full px-2 text-base sm:text-sm block"
            value={form.role}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as Role }))}
          >
            <option value="member">Člen</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        {form.role === "member" && (
          <label className="text-sm sm:text-xs flex items-center gap-1 h-9 mt-5">
            <input type="checkbox" checked={form.free} onChange={(e) => setForm((f) => ({ ...f, free: e.target.checked }))} />
            Zdarma (bez platby)
          </label>
        )}
        <button disabled={saving} className="h-9 px-3 text-base sm:text-sm disabled:opacity-50 btn-primary">
          {saving ? "Přidávám…" : "Přidat"}
        </button>
      </form>
      {error && <p className="text-base sm:text-sm text-red-600">{error}</p>}
    </div>
    </div>
  );
}

interface EmailTemplateAdmin {
  key: string;
  label: string;
  description: string;
  vars: string[];
  subject: string;
  body: string;
  defaultSubject: string;
  defaultBody: string;
  customized: boolean;
  updatedAt: string | null;
}

interface EmailLogEntry {
  id: string;
  type: string;
  recipient: string;
  subject: string;
  status: "sent" | "failed" | "skipped";
  error?: string;
  createdAt: string;
}

function statusLabel(status: EmailLogEntry["status"]) {
  if (status === "sent") return { text: "Odesláno", cls: "text-green-700 bg-green-50" };
  if (status === "failed") return { text: "Chyba", cls: "text-red-700 bg-red-50" };
  return { text: "Přeskočeno", cls: "text-gray-700 sm:text-gray-500 bg-gray-100" };
}

// Komu chodí e-maily správy (upozornění, podklady k dokladům, kontaktní formulář). Hodnota z tohoto formuláře
// má přednost; když je pole prázdné, použije se záložní nastavení ve Vercelu. Ukládá se do databáze (app_settings).
type RecipientRow = {
  key: "admin" | "invoice" | "contact";
  label: string;
  help: string;
  stored: string[];
  effective: string[];
  source: "settings" | "fallback";
  updatedAt: string | null;
  updatedBy: string | null;
};

function RecipientsTab() {
  const [rows, setRows] = useState<RecipientRow[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    const res = await fetch("/api/admin/nastaveni-emailu");
    if (res.ok) setRows(await res.json());
    else setError("Nepodařilo se načíst příjemce.");
  }

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  function draftFor(r: RecipientRow) {
    return drafts[r.key] ?? r.stored.join(", ");
  }

  async function save(r: RecipientRow) {
    setSaving(r.key);
    setSaved(null);
    setError(null);
    const res = await fetch("/api/admin/nastaveni-emailu", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ group: r.key, emails: draftFor(r) }),
    });
    setSaving(null);
    if (res.ok) {
      setDrafts((d) => {
        const next = { ...d };
        delete next[r.key];
        return next;
      });
      await load();
      setSaved(r.key);
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Nepodařilo se uložit.");
    }
  }

  if (loading) return <p className="text-base sm:text-sm text-gray-600 sm:text-gray-400">Načítám…</p>;

  return (
    <div className="space-y-4">
      <p className="text-sm sm:text-xs text-gray-700 sm:text-gray-500">
        Adresy oddělte čárkou. Změna platí hned. Když pole nevyplníte, použije se záložní nastavení ze serveru.
      </p>
      {error && <p className="text-base sm:text-sm text-red-600">{error}</p>}
      {rows.map((r) => {
        const changed = draftFor(r) !== r.stored.join(", ");
        return (
          <div key={r.key} className="border-t border-gray-100 pt-3 first:border-t-0 first:pt-0 space-y-1.5">
            <p className="text-base sm:text-sm font-medium">{r.label}</p>
            <p className="text-sm sm:text-xs text-gray-700 sm:text-gray-500">{r.help}</p>
            <textarea
              className="w-full border border-gray-200 rounded-md px-2.5 py-2 text-base sm:text-sm"
              rows={2}
              value={draftFor(r)}
              placeholder="např. jmeno@example.cz, druhy@example.cz"
              onChange={(e) => {
                setSaved(null);
                setDrafts((d) => ({ ...d, [r.key]: e.target.value }));
              }}
            />
            <p className="text-sm sm:text-xs text-gray-700 sm:text-gray-500">
              Teď chodí na: <span className="text-gray-800">{r.effective.join(", ")}</span>
              {r.source === "fallback" && " (záložní nastavení)"}
            </p>
            {r.updatedAt && r.source === "settings" && (
              <p className="text-sm sm:text-xs text-gray-600 sm:text-gray-400">
                Naposledy upraveno {new Date(r.updatedAt).toLocaleString("cs-CZ")}
                {r.updatedBy ? ", " + r.updatedBy : ""}
              </p>
            )}
            <div className="flex items-center gap-3">
              <button
                onClick={() => save(r)}
                disabled={saving === r.key || !changed}
                className="h-8 px-3 text-sm sm:text-xs disabled:opacity-40 btn-primary"
              >
                {saving === r.key ? "Ukládám…" : "Uložit"}
              </button>
              {saved === r.key && <span className="text-sm sm:text-xs text-green-700">Uloženo</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Editace textů e-mailových šablon a přehled odeslaných e-mailů. Šablony se
// needitují v kódu, ale přes tenhle formulář — text s {{promennymi}} se uloží
// do databáze a při odesílání nahradí výchozí verzi v kódu.
function EmailsPanel({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<"templates" | "log" | "recipients">("templates");
  const [templates, setTemplates] = useState<EmailTemplateAdmin[]>([]);
  const [log, setLog] = useState<EmailLogEntry[]>([]);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { subject: string; body: string }>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadTemplates() {
    const res = await fetch("/api/admin/email-templates");
    if (res.ok) setTemplates(await res.json());
  }

  async function loadLog() {
    const res = await fetch("/api/admin/email-log?limit=100");
    if (res.ok) setLog(await res.json());
  }

  useEffect(() => {
    Promise.all([loadTemplates(), loadLog()]).finally(() => setLoading(false));
  }, []);

  function draftFor(t: EmailTemplateAdmin) {
    return drafts[t.key] ?? { subject: t.subject, body: t.body };
  }

  async function save(t: EmailTemplateAdmin) {
    const draft = draftFor(t);
    setSaving(t.key);
    setError(null);
    const res = await fetch(`/api/admin/email-templates/${t.key}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    setSaving(null);
    if (res.ok) {
      await loadTemplates();
    } else {
      const data = await res.json();
      setError(data.error || "Nepodařilo se uložit.");
    }
  }

  async function resetToDefault(t: EmailTemplateAdmin) {
    if (!confirm("Vrátit tuhle šablonu zpátky na výchozí text?")) return;
    setSaving(t.key);
    setError(null);
    const res = await fetch(`/api/admin/email-templates/${t.key}`, { method: "DELETE" });
    setSaving(null);
    if (res.ok) {
      setDrafts((d) => {
        const next = { ...d };
        delete next[t.key];
        return next;
      });
      await loadTemplates();
    } else {
      const data = await res.json();
      setError(data.error || "Nepodařilo se obnovit výchozí text.");
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-xl p-5 w-full max-w-2xl space-y-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <p className="font-medium">E-maily</p>
          <button onClick={onClose} className="text-gray-600 sm:text-gray-400 hover:text-gray-700 text-base sm:text-sm">✕</button>
        </div>

        <div className="flex gap-1 bg-gray-100 rounded-md p-1 text-sm sm:text-xs w-fit">
          <button
            onClick={() => setTab("templates")}
            className={`h-7 px-2.5 rounded ${tab === "templates" ? "bg-white shadow-sm font-medium" : "text-gray-700 sm:text-gray-500"}`}
          >
            Šablony
          </button>
          <button
            onClick={() => setTab("log")}
            className={`h-7 px-2.5 rounded ${tab === "log" ? "bg-white shadow-sm font-medium" : "text-gray-700 sm:text-gray-500"}`}
          >
            Log odeslaných
          </button>
          <button
            onClick={() => setTab("recipients")}
            className={`h-7 px-2.5 rounded ${tab === "recipients" ? "bg-white shadow-sm font-medium" : "text-gray-700 sm:text-gray-500"}`}
          >
            Příjemci
          </button>
        </div>

        {error && <p className="text-base sm:text-sm text-red-600">{error}</p>}
        {loading && <p className="text-base sm:text-sm text-gray-600 sm:text-gray-400">Načítám…</p>}

        {!loading && tab === "templates" && (
          <div className="space-y-2">
            {templates.map((t) => {
              const draft = draftFor(t);
              const open = openKey === t.key;
              const dirty = draft.subject !== t.subject || draft.body !== t.body;
              return (
                <div key={t.key} className="border border-gray-200 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setOpenKey(open ? null : t.key)}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2.5 text-left"
                  >
                    <span>
                      <span className="text-base sm:text-sm font-medium">{t.label}</span>
                      {t.customized && (
                        <span className="ml-2 text-sm sm:text-xs bg-brand-accentSoft/60 text-brand-accentDark px-1.5 py-0.5 rounded">upraveno</span>
                      )}
                      <span className="block text-sm sm:text-xs text-gray-600 sm:text-gray-400 mt-0.5">{t.description}</span>
                    </span>
                    <span className="text-gray-600 sm:text-gray-400 text-sm sm:text-xs shrink-0">{open ? "skrýt ▲" : "upravit ▼"}</span>
                  </button>
                  {open && (
                    <div className="px-3 pb-3 space-y-2 border-t border-gray-100 pt-3">
                      <p className="text-sm sm:text-xs text-gray-600 sm:text-gray-400">
                        Dostupné proměnné: {t.vars.map((v) => `{{${v}}}`).join(", ")}
                      </p>
                      <label className="block text-sm sm:text-xs">
                        Předmět
                        <input
                          className="mt-1 w-full h-9 border border-brand-inkSoft/60 rounded-md px-2 text-base sm:text-sm"
                          value={draft.subject}
                          onChange={(e) =>
                            setDrafts((d) => ({ ...d, [t.key]: { subject: e.target.value, body: draft.body } }))
                          }
                        />
                      </label>
                      <label className="block text-sm sm:text-xs">
                        Text (HTML)
                        <textarea
                          className="mt-1 w-full h-40 border border-brand-inkSoft/60 rounded-md px-2 py-1.5 text-base sm:text-sm font-mono"
                          value={draft.body}
                          onChange={(e) =>
                            setDrafts((d) => ({ ...d, [t.key]: { subject: draft.subject, body: e.target.value } }))
                          }
                        />
                      </label>
                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          onClick={() => resetToDefault(t)}
                          disabled={saving === t.key}
                          className="text-sm sm:text-xs text-gray-700 sm:text-gray-500 hover:text-gray-800 disabled:opacity-50"
                        >
                          Obnovit výchozí text
                        </button>
                        <button
                          type="button"
                          onClick={() => save(t)}
                          disabled={saving === t.key || !dirty}
                          className="h-9 px-4 text-base sm:text-sm disabled:opacity-40 btn-primary"
                        >
                          {saving === t.key ? "Ukládám…" : "Uložit"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {tab === "recipients" && <RecipientsTab />}

        {!loading && tab === "log" && (
          <div className="space-y-2">
            {log.length === 0 && <p className="text-base sm:text-sm text-gray-600 sm:text-gray-400">Zatím žádné odeslané e-maily.</p>}
            {log.map((entry) => {
              const s = statusLabel(entry.status);
              return (
                <div key={entry.id} className="border-t border-gray-100 pt-2 first:border-t-0 first:pt-0 text-base sm:text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium">{entry.subject}</span>
                    <span className={`text-sm sm:text-xs px-1.5 py-0.5 rounded shrink-0 ${s.cls}`}>{s.text}</span>
                  </div>
                  <p className="text-sm sm:text-xs text-gray-600 sm:text-gray-400">
                    {entry.type} · {entry.recipient} · {new Date(entry.createdAt).toLocaleString("cs-CZ")}
                  </p>
                  {entry.error && <p className="text-sm sm:text-xs text-red-600 mt-0.5">{entry.error}</p>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// Přehled "Odkud o nás víte?" — součty napříč žádostmi, přihláškami/platbami na kurz
// a nákupy poukazů (GET /api/admin/referral-stats). Jen pro orientaci, nic se tu needituje.
function ReferralStatsPanel({ onClose }: { onClose: () => void }) {
  const [combined, setCombined] = useState<{ label: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/referral-stats")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setCombined(Array.isArray(d.combined) ? d.combined : []))
      .catch(() => setError("Nepodařilo se načíst přehled."))
      .finally(() => setLoading(false));
  }, []);

  const total = combined.reduce((sum, r) => sum + r.count, 0);

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-xl p-5 w-full max-w-md space-y-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <p className="font-medium">Odkud nás znají</p>
          <button onClick={onClose} className="text-gray-600 sm:text-gray-400 hover:text-gray-700 text-base sm:text-sm">✕</button>
        </div>
        <p className="text-sm sm:text-xs text-gray-700 sm:text-gray-500">
          Součet za všechny žádosti, přihlášky/platby na kurz a nákupy poukazů, kde návštěvník pole nepovinně vyplnil.
        </p>
        {loading && <p className="text-base sm:text-sm text-gray-600 sm:text-gray-400">Načítám…</p>}
        {error && <p className="text-base sm:text-sm text-red-600">{error}</p>}
        {!loading && !error && combined.length === 0 && (
          <p className="text-base sm:text-sm text-gray-700 sm:text-gray-500">Zatím žádná vyplněná odpověď.</p>
        )}
        {combined.length > 0 && (
          <div className="space-y-2">
            {combined.map((r) => (
              <div key={r.label} className="flex items-center justify-between text-base sm:text-sm border-t border-gray-100 pt-2 first:border-t-0 first:pt-0">
                <span>{r.label}</span>
                <span className="text-gray-700 sm:text-gray-500">
                  {r.count} {total > 0 ? `· ${Math.round((r.count / total) * 100)} %` : ""}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AdminDashboard({ session, onLogout }: { session: SessionUser; onLogout: () => void }) {
  const [view, setView] = useState<ViewMode>("month");
  const [selectedDay, setSelectedDay] = useState<string>(() => iso(new Date()));
  const [anchor, setAnchor] = useState(new Date());
  const [filterResource, setFilterResource] = useState<ResourceId | "summary">("summary");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [quickAdd, setQuickAdd] = useState<{ resource: ResourceId; date: string } | null>(null);
  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);
    const [pickItems, setPickItems] = useState<Booking[] | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [showMembers, setShowMembers] = useState(false);
  // Počet žádostí o členství čekajících na schválení (upozornění nahoře, viz box „Žádosti o členství“).
  const [memberRequestNames, setMemberRequestNames] = useState<string[]>([]);
  async function loadMemberRequests() {
    if (session.role !== "admin") return;
    try {
      const res = await fetch("/api/admin/membership-requests");
      if (res.ok) setMemberRequestNames(((await res.json()) as { name: string }[]).map((r) => r.name));
    } catch {
      // upozornění je jen doplněk, chyba se ignoruje
    }
  }
  const [showEmails, setShowEmails] = useState(false);
  const [showPromo, setShowPromo] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [adminMenu, setAdminMenu] = useState(false);
  const adminMenuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!adminMenu) return;
    const onDown = (e: MouseEvent) => {
      if (adminMenuRef.current && !adminMenuRef.current.contains(e.target as Node)) setAdminMenu(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAdminMenu(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [adminMenu]);
  const [showReferral, setShowReferral] = useState(false);
  const [members, setMembers] = useState<AppUser[]>([]);
  const [matchedMemberId, setMatchedMemberId] = useState<string | null>(null);
  const [form, setForm] = useState<{
    resource: ResourceId;
    startTime: string;
    endTime: string;
    title: string;
    requesterContact: string;
    category: "pronajem" | "kurz";
    capacity: string;
    price: string;
    courseType: string;
  }>({
    resource: "stul1",
    startTime: "09:00",
    endTime: "11:00",
    title: "",
    requesterContact: "",
    category: "pronajem",
    capacity: "",
    price: "",
    courseType: "",
  });
  const [signups, setSignups] = useState<CourseSignup[]>([]);
  const [tiers, setTiers] = useState<{ id: string; minFillPercent: number; discountPercent: number; sortOrder: number }[]>([]);

  const date = iso(anchor);
  const isAdmin = session.role === "admin";
  useEffect(() => {
    loadMemberRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  async function load() {
    const res = await fetch("/api/bookings");
    setBookings(await res.json());
  }

  async function loadSignups() {
    const res = await fetch("/api/signups");
    if (res.ok) setSignups(await res.json());
  }

  const [vouchers, setVouchers] = useState<{ id: string; code: string; courseTitle: string; people: number; castingCount: number; amountCzk: number; buyerName: string; buyerEmail: string; buyerPhone?: string; recipientName?: string; recipientEmail?: string; recipientPhone?: string; bookingId?: string; status: "active" | "redeemed"; expiresAt: string }[]>([]);

  async function loadVouchers() {
    const res = await fetch("/api/vouchers");
    if (res.ok) setVouchers(await res.json());
  }

  async function resendVoucher(id: string, email: string) {
    if (!window.confirm("Poslat poukaz s PDF znovu na " + email + "?")) return;
    const res = await fetch("/api/vouchers/" + id, { method: "POST" });
    window.alert(res.ok ? "E-mail s poukazem byl odeslán." : "Odeslání se nepodařilo.");
  }

  async function setVoucherStatus(id: string, status: "active" | "redeemed") {
    await fetch("/api/vouchers/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    loadVouchers();
  }

  type DokladItem = { id: string; kind: "kurz" | "poukaz" | "clenstvi"; description: string; amountCzk: number; baseCzk: number; vatCzk: number; paidAt: string; billing: { name: string; company?: string; ico?: string; email: string; address: { line1?: string; line2?: string; city?: string; postalCode?: string; country?: string }; taxIds: { type: string; value: string }[] } | null; status: "pending" | "issued"; invoiceNumber?: string; invoiceUrl?: string; correctionNeeded: boolean; refundedCzk: number; overdue: boolean };
  const [doklady, setDoklady] = useState<{ open: DokladItem[]; done: DokladItem[] }>({ open: [], done: [] });

  async function loadDoklady() {
    const res = await fetch("/api/admin/doklady");
    if (res.ok) setDoklady(await res.json());
  }

  // Platba vrácená celá a bez vystaveného dokladu: doklad se nevystavuje, položka se jen uzavře.
  async function dokladVoid(id: string) {
    if (!window.confirm("Platba byla vrácena celá a doklad nebyl vystaven. Uzavřít položku bez dokladu?")) return;
    const patch = (body: object) => fetch("/api/admin/doklady/" + id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    await patch({ action: "issued", number: "nevystaveno, vráceno celé" });
    await patch({ action: "correction_done" });
    loadDoklady();
  }

  async function dokladAction(id: string, action: "issued" | "reopen" | "correction_done") {
    let number: string | undefined;
    let url: string | undefined;
    if (action === "issued") {
      const n = window.prompt("Číslo faktury nebo odkaz na ni v Caflou (nepovinné). Odkaz vložte celý, začíná https://", "");
      if (n === null) return;
      const v = n.trim();
      if (/^https?:\/\//i.test(v)) url = v;
      else number = v;
    }
    await fetch("/api/admin/doklady/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, number, url }),
    });
    loadDoklady();
  }

  async function loadTiers() {
    const res = await fetch("/api/discount-tiers");
    if (res.ok) setTiers(await res.json());
  }

  useEffect(() => {
    if (isAdmin) { loadVouchers(); loadDoklady(); }
  }, [isAdmin]);

  function updateTierField(id: string, field: "minFillPercent" | "discountPercent", value: number) {
    setTiers((prev) => prev.map((t) => (t.id === id ? { ...t, [field]: value } : t)));
  }

  async function saveTier(t: { id: string; minFillPercent: number; discountPercent: number; sortOrder: number }) {
    const res = await fetch("/api/discount-tiers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(t),
    });
    if (res.ok) toast("Sleva uložena.");
    loadTiers();
  }

  async function addTier() {
    await fetch("/api/discount-tiers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ minFillPercent: 50, discountPercent: 10, sortOrder: tiers.length + 1 }),
    });
    loadTiers();
  }

  async function deleteTier(id: string) {
    await fetch("/api/discount-tiers?id=" + id, { method: "DELETE" });
    loadTiers();
  }

  useEffect(() => {
    load();
    loadSignups();
  }, []);

  // Pro našeptávání jmen registrovaných členů při zadávání rezervace — jen admin
  // (GET /api/users je admin-only a jen admin zadává rezervace "za někoho jiného").
  useEffect(() => {
    if (!isAdmin) return;
    fetch("/api/users")
      .then((r) => (r.ok ? r.json() : []))
      .then(setMembers);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onTitleChange(value: string) {
    const match = members.find((m) => m.name.toLowerCase() === value.trim().toLowerCase());
    setMatchedMemberId(match ? match.id : null);
    setForm((f) => ({
      ...f,
      title: value,
      requesterContact: match && !f.requesterContact ? match.email : f.requesterContact,
    }));
  }

  function goto(view_: ViewMode, d: Date) {
    setAnchor(d);
    setView(view_);
  }

  const pending = useMemo(
    () => bookings.filter((b) => b.status === "pending").sort((a, b) => (a.date < b.date ? -1 : 1)),
    [bookings]
  );

  const pendingSignups = useMemo(() => signups.filter((s) => s.status === "pending"), [signups]);
  const signupBookingTitle = (bookingId: string) => bookings.find((b) => b.id === bookingId)?.title || "kurz";
  const signupBookingDate = (bookingId: string) => {
    const b = bookings.find((b) => b.id === bookingId);
    return b ? `${fmt(new Date(b.date))} ${b.startTime}–${b.endTime}` : "";
  };

  const myBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.userId === session.id && b.status === "confirmed" && b.date >= iso(new Date()))
        .sort((a, b) => (a.date === b.date ? (a.startTime < b.startTime ? -1 : 1) : a.date < b.date ? -1 : 1)),
    [bookings, session.id]
  );

  const confirmedByResourceToday = useMemo(() => {
    const map: Record<string, Booking[]> = {};
    for (const r of Object.keys(RESOURCE_LABELS)) map[r] = [];
    for (const b of bookings) {
      if (b.status !== "confirmed" || b.date !== date) continue;
      if (map[b.resource]) map[b.resource].push(b);
    }
    return map;
  }, [bookings, date]);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [savedInfo, setSavedInfo] = useState<string | null>(null);
  useEffect(() => {
    if (!savedInfo) return;
    const t = setTimeout(() => setSavedInfo(null), 8000);
    return () => clearTimeout(t);
  }, [savedInfo]);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    function onToast(e: Event) {
      setToastMsg((e as CustomEvent<string>).detail);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setToastMsg(null), 4000);
    }
    window.addEventListener("admin-toast", onToast);
    return () => {
      window.removeEventListener("admin-toast", onToast);
      if (timer) clearTimeout(timer);
    };
  }, []);

  // Zpráva po návratu ze Stripe (platba / správa členství).
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("clenstvi");
    if (!p) return;
    const msgs: Record<string, string> = {
      ok: "Díky! Členství je zaplacené. Potvrzení a fakturu ti pošle Stripe e-mailem.",
      zruseno: "Platba členství byla zrušena. Zkusit ji znovu můžeš přes odkaz Členství nahoře.",
      zdarma: "Máš členství zdarma, platit nemusíš.",
      aktivni: "Členství už máš aktivní. Správu najdeš pod odkazem Členství nahoře.",
      chyba: "Členství se nepodařilo otevřít. Zkus to prosím znovu.",
    };
    if (msgs[p]) toast(msgs[p]);
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  async function createBooking(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, date, memberUserId: matchedMemberId }),
    });
    if (res.ok) {
      setForm((f) => ({ ...f, title: "", requesterContact: "" }));
      setMatchedMemberId(null);
      toast("Termín uložen: " + form.title + " (" + date + ")");
      setSavedInfo("Uloženo: " + form.title + " (" + date + ", " + form.startTime + "–" + form.endTime + ")");
      load();
    } else {
      const data = await res.json();
      setError(data.error || "Nepodařilo se uložit.");
    }
  }

  async function decideSignup(id: string, action: "approve" | "reject") {
    setError(null);
    const res = await fetch(`/api/signups/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      toast(action === "approve" ? "Přihláška schválena." : "Přihláška zamítnuta.");
      loadSignups();
    } else {
      const data = await res.json();
      setError(data.error || "Nepodařilo se rozhodnout.");
    }
  }

  async function decide(id: string, action: "approve" | "reject") {
    setError(null);
    const res = await fetch(`/api/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, note: noteDrafts[id] }),
    });
    if (res.ok) {
      setNoteDrafts((d) => {
        const next = { ...d };
        delete next[id];
        return next;
      });
      toast(action === "approve" ? "Žádost schválena." : "Žádost zamítnuta.");
      load();
    } else {
      const data = await res.json();
      setError(data.error || "Nepodařilo se rozhodnout.");
    }
  }

  const weekCell = (r: ResourceId, i: number) => {
        const d = addDays(startOfWeekMon(anchor), i);
        const dISO = iso(d);
        const eff = effectiveStatus(r, dISO, bookings);
        // Příprava/úklid kolem akce na celý ateliér: člen vidí poznámku a smí jen stoly, admin smí vše.
        const wins = windowsOnDate(bookings, dISO);
        const prepKinds = wins.length > 0 && eff.kind !== "confirmed" && eff.kind !== "blocked";
        const prepLocked = prepKinds && restrictedInWindow(isAdmin ? "admin" : "member", r);
        const prepLabel = wins.some((w) => w.kind === "cleanup") ? "probíhá úklid" : "příprava";
        const prepTime = wins.map((w) => `${w.start}–${w.end}`).join(", ");
        const cellText =
          prepLocked
            ? prepLabel
            : eff.kind === "confirmed"
            ? eff.items.map((b) => `${b.startTime}–${b.endTime}`).join(", ")
            : eff.kind === "blocked"
            ? `${eff.by.startTime}–${eff.by.endTime}`
            : eff.kind === "pending"
            ? "čeká"
            : "";
        const hoverTitle =
          prepKinds
            ? `${prepLabel} (${prepTime})${prepLocked ? "" : isAdmin ? " — jako admin můžeš rezervovat i tak" : " — stoly rezervovat můžeš"}`
            : eff.kind === "confirmed"
            ? eff.items.map((b) => `${b.title} ${b.startTime}–${b.endTime}`).join(", ")
            : eff.kind === "blocked"
            ? `Blokováno (${RESOURCE_LABELS[eff.by.resource]} ${eff.by.startTime}–${eff.by.endTime})`
            : eff.kind === "pending"
            ? "Čeká na schválení"
            : "volno — klik pro rezervaci";
    const onClick = () => {
      if (eff.kind === "confirmed" && eff.items.length === 1) {
        setDetailBooking(eff.items[0]);
        return;
      }
      if (eff.kind === "blocked") {
        setDetailBooking(eff.by);
        return;
      }
      if (prepLocked) {
        toast(`${prepLabel} ateliéru (${prepTime}) — v tuto dobu lze rezervovat jen stoly.`);
        return;
      }
      setQuickAdd({ resource: r, date: dISO });
    };
    return { d, dISO, eff, prepLocked, cellText, hoverTitle, onClick };
  };

  const showQuickBlocks = form.resource === "pingpong" || form.resource === "klubovna";

  return (
    <main className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex gap-1 bg-gray-100 rounded-md p-1 text-sm sm:text-xs">
          {(["day", "week", "month", "quarter", "year"] as ViewMode[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`h-10 sm:h-7 px-2 sm:px-2.5 rounded ${view === v ? "bg-white shadow-sm font-medium" : "text-gray-700 sm:text-gray-500"}`}
            >
              {v === "day" ? "Den" : v === "week" ? "Týden" : v === "month" ? "Měsíc" : v === "quarter" ? "Kvartál" : "Rok"}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="flex items-center gap-1 text-sm sm:text-xs text-gray-600 sm:text-gray-400">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
            </svg>
            {session.name} · {isAdmin ? "admin" : "člen"}
          </span>
          {isAdmin && (
            <div className="relative" ref={adminMenuRef}>
              <button
                onClick={() => setAdminMenu((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={adminMenu}
                className="text-base sm:text-sm text-gray-700 sm:text-gray-500 hover:text-gray-800 inline-flex items-center gap-1 h-10 sm:h-auto"
              >
                Správa
                {memberRequestNames.length > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 rounded-full bg-brand-accent text-brand-navy text-sm sm:text-xs font-bold">
                    {memberRequestNames.length}
                  </span>
                )}
                <span aria-hidden="true" className="text-xs sm:text-[11px]">▾</span>
              </button>
              {adminMenu && (
                <div role="menu" className="fixed left-3 right-3 sm:absolute sm:left-auto sm:right-0 z-40 mt-2 sm:w-56 rounded-lg border border-gray-200 bg-white py-1 shadow-lg text-lg sm:text-sm">
                  {([
                    ["Objednávky", () => setShowOrders(true), 0],
                    ["Účty", () => setShowMembers(true), memberRequestNames.length],
                    ["E-maily", () => setShowEmails(true), 0],
                    ["Slevové kódy", () => setShowPromo(true), 0],
                    ["Odkud nás znají", () => setShowReferral(true), 0],
                  ] as [string, () => void, number][]).map(([label, fn, n]) => (
                    <button
                      key={label}
                      role="menuitem"
                      onClick={() => {
                        setAdminMenu(false);
                        fn();
                      }}
                      className="flex w-full items-center justify-between px-4 py-3.5 sm:py-2.5 text-left text-gray-800 hover:bg-gray-50"
                    >
                      {label}
                      {n > 0 && <span className="inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 rounded-full bg-brand-accent text-brand-navy text-sm sm:text-xs font-bold">{n}</span>}
                    </button>
                  ))}
                  <a
                    role="menuitem"
                    href="https://github.com/milansvolba/atelier-rezervace/edit/main/lib/cenik.ts"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Otevře ceník na GitHubu k úpravě (ceny kurzů a odlitků)"
                    className="flex w-full items-center px-4 py-3.5 sm:py-2.5 text-gray-800 hover:bg-gray-50"
                  >
                    Ceník ↗
                  </a>
                </div>
              )}
            </div>
          )}
          {!isAdmin && !session.membershipFree && (
            <a href="/api/membership/manage" className="text-base sm:text-sm text-gray-700 sm:text-gray-500 hover:text-gray-800">
              Členství
            </a>
          )}
          <button onClick={onLogout} className="text-base sm:text-sm text-gray-700 sm:text-gray-500 hover:text-gray-800 h-10 sm:h-auto">
            Odhlásit
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setAnchor((a) => shiftAnchor(view, a, -1))}
            className="h-8 w-8 rounded-full border border-brand-inkSoft/50 text-base sm:text-sm"
            aria-label="Předchozí"
          >
            ‹
          </button>
          <p className="font-medium sm:min-w-[220px]">{rangeLabel(view, anchor)}</p>
          <button
            onClick={() => setAnchor((a) => shiftAnchor(view, a, 1))}
            className="h-8 w-8 rounded-full border border-brand-inkSoft/50 text-base sm:text-sm"
            aria-label="Následující"
          >
            ›
          </button>
          <button
            onClick={() => setAnchor(new Date())}
            className="h-8 px-3 rounded-full border border-brand-inkSoft/50 text-sm sm:text-xs text-gray-700 sm:text-gray-500"
          >
            Dnes
          </button>
        </div>

        {view !== "day" && view !== "week" && (
          <select
            className="h-8 border border-brand-inkSoft/50 rounded-full px-2 text-base sm:text-sm"
            value={filterResource}
            onChange={(e) => setFilterResource(e.target.value as ResourceId | "summary")}
          >
            <option value="summary">Souhrn (všechna místa)</option>
            {PHYSICAL_RESOURCES.map((r) => (
              <option key={r} value={r}>
                {RESOURCE_LABELS[r]}
              </option>
            ))}
          </select>
        )}
      </div>

      {error && <div className="bg-white border border-red-200 text-red-600 rounded-xl p-3 text-base sm:text-sm">{error}</div>}

      {isAdmin && memberRequestNames.length + pending.length + pendingSignups.length > 0 && (
        <a
          href="#cekajici-a-nejblizsi"
          className="lg:hidden flex items-center justify-between gap-3 rounded-xl border-2 border-brand-accent/60 bg-brand-accentSoft/30 px-4 py-3 text-base sm:text-sm"
        >
          <span>
            <span className="inline-flex items-center justify-center min-w-[1.5rem] h-6 px-1.5 mr-2 rounded-full bg-brand-accent text-brand-navy text-sm sm:text-xs font-bold">
              {memberRequestNames.length + pending.length + pendingSignups.length}
            </span>
            Čeká na vyřízení
          </span>
          <span className="text-gray-600">Zobrazit ↓</span>
        </a>
      )}

      {/* Široká obrazovka: kalendář vlevo, co čeká na schválení a nejbližší akce vpravo. Na menších jeden sloupec jako dřív. */}
      <div className={`grid grid-cols-1 gap-6 items-start ${isAdmin || myBookings.length > 0 ? "lg:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_700px]" : ""}`}>
      <div id="cekajici-a-nejblizsi" className={`order-2 space-y-6 2xl:space-y-0 2xl:grid 2xl:grid-cols-2 2xl:gap-6 2xl:items-start ${isAdmin || myBookings.length > 0 ? "" : "hidden"}`}>
      {isAdmin && memberRequestNames.length > 0 && (
        <div className="bg-brand-accentSoft/30 border-2 border-brand-accent/60 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center justify-center min-w-[1.5rem] h-6 px-1.5 rounded-full bg-brand-accent text-brand-navy text-sm sm:text-xs font-bold">
              {memberRequestNames.length}
            </span>
            <p className="font-semibold text-brand-accentDark">Žádosti o členství v klubu</p>
          </div>
          <p className="text-base sm:text-sm text-brand-accentDark mb-3">{memberRequestNames.join(", ")}</p>
          <button onClick={() => setShowMembers(true)} className="h-9 px-3 rounded-full bg-brand-accent hover:bg-brand-accentHover text-brand-navy text-base sm:text-sm font-medium">
            Otevřít a schválit
          </button>
        </div>
      )}
      {isAdmin && pending.length > 0 && (
        <div className="bg-brand-accentSoft/30 border-2 border-brand-accent/60 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center justify-center min-w-[1.5rem] h-6 px-1.5 rounded-full bg-brand-accent text-brand-navy text-sm sm:text-xs font-bold">
              {pending.length}
            </span>
            <p className="font-semibold text-brand-accentDark">Žádosti ke schválení</p>
          </div>
          <div className="space-y-3">
            {pending.map((p) => (
              <div key={p.id} className="border-t border-brand-accent/60 pt-3 first:border-t-0 first:pt-0 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-base sm:text-sm font-medium text-brand-accentDark">
                      {RESOURCE_LABELS[p.resource]} · {fmt(new Date(p.date))} {p.startTime}–{p.endTime}
                      {p.category === "kurz" && (
                        <span className="ml-2 text-sm sm:text-xs bg-brand-accentSoft text-brand-accentDark px-1.5 py-0.5 rounded">Kurz</span>
                      )}
                    </p>
                    <p className="text-sm sm:text-xs text-brand-accentDark/70">
                      {p.requesterName} · {p.requesterContact}
                      {p.note ? ` · ${p.note}` : ""}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <button onClick={() => decide(p.id, "approve")} className="h-8 px-3 rounded-md bg-white border border-brand-accent/60 text-sm sm:text-xs hover:bg-brand-accentSoft/60">
                      Schválit
                    </button>
                    <button onClick={() => decide(p.id, "reject")} className="h-8 px-3 rounded-md bg-white border border-brand-accent/60 text-sm sm:text-xs hover:bg-brand-accentSoft/60">
                      Zamítnout
                    </button>
                  </div>
                </div>
                <input
                  className="w-full h-8 border border-brand-accent/60 rounded-md px-2 text-sm sm:text-xs bg-white"
                  placeholder="Poznámka pro žadatele (nepovinné, přidá se do e-mailu s rozhodnutím)"
                  value={noteDrafts[p.id] || ""}
                  onChange={(e) => setNoteDrafts((d) => ({ ...d, [p.id]: e.target.value }))}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {isAdmin && pendingSignups.length > 0 && (
        <div className="bg-brand-sea/5 border-2 border-brand-sea/30 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center justify-center min-w-[1.5rem] h-6 px-1.5 rounded-full bg-brand-sea text-white text-sm sm:text-xs font-bold">
              {pendingSignups.length}
            </span>
            <p className="font-semibold text-brand-sea">Přihlášky na kurzy</p>
          </div>
          <div className="space-y-3">
            {pendingSignups.map((s) => (
              <div key={s.id} className="border-t border-brand-sea/30 pt-3 first:border-t-0 first:pt-0 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-base sm:text-sm font-medium text-brand-sea">
                      {signupBookingTitle(s.bookingId)} · {signupBookingDate(s.bookingId)}
                    </p>
                    <p className="text-sm sm:text-xs text-brand-sea/70">
                      {s.name} · {s.contact}{s.phone ? " · tel. " + s.phone : ""} · {s.people} {s.people === 1 ? "osoba" : "osoby/osob"}
                      {s.note ? ` · ${s.note}` : ""}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <button onClick={() => decideSignup(s.id, "approve")} className="h-8 px-3 rounded-md bg-white border border-brand-sea/30 text-sm sm:text-xs hover:bg-brand-sea/10">
                      Schválit
                    </button>
                    <button onClick={() => decideSignup(s.id, "reject")} className="h-8 px-3 rounded-md bg-white border border-brand-sea/30 text-sm sm:text-xs hover:bg-brand-sea/10">
                      Zamítnout
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      
      {myBookings.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="font-medium mb-3">Nejbližší akce</p>
          <div className="space-y-2">
            {myBookings.slice(0, 3).map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between text-base sm:text-sm border-t border-gray-100 pt-2 first:border-t-0 first:pt-0 gap-3"
              >
                <span>
                  {RESOURCE_LABELS[b.resource]} · {fmt(new Date(b.date))} {b.startTime}–{b.endTime} · {b.title}
                </span>
                <button
                  onClick={() => setDetailBooking(b)}
                  className="h-7 px-2.5 rounded-full border border-brand-inkSoft/50 text-sm sm:text-xs shrink-0"
                >
                  Změnit
                </button>
              </div>
            ))}
          </div>
          {myBookings.length > 3 && (
            <p className="text-sm sm:text-xs text-gray-600 sm:text-gray-400 mt-3">
              + {myBookings.length - 3} dalších — najdeš je v kalendáři.
            </p>
          )}
        </div>
      )}


      {isAdmin && (
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="font-medium mb-1">Doklad k vystavení{doklady.open.length > 0 ? " (" + doklady.open.length + ")" : ""}</p>
          <p className="text-sm sm:text-xs text-gray-700 sm:text-gray-500 mb-3">
            Zaplacené objednávky firem (nakupují na IČO), u kterých ještě není vystavená faktura v Caflou. Soukromým osobám se doklad nevystavuje, stačí jim potvrzení ze Stripe, proto se tu neukazují. Datum uskutečnění plnění = datum přijetí platby. Po vystavení klikni na „Vystaveno“.
          </p>
          {doklady.open.length === 0 && <p className="text-base sm:text-sm text-gray-600 sm:text-gray-400">Vše vystaveno.</p>}
          <div className="space-y-2">
            {doklady.open.map((d) => {
              const addr = addressLine(d.billing?.address);
              return (
                <div key={d.id} className={"border rounded-md p-3 text-base sm:text-sm flex items-start justify-between gap-3 flex-wrap " + (d.overdue ? "border-red-300 bg-red-50" : "border-gray-100")}>
                  <div>
                    <p className="font-medium">
                      {d.billing?.company || d.billing?.name || "—"} · {d.amountCzk.toLocaleString("cs-CZ", { minimumFractionDigits: d.amountCzk % 1 ? 2 : 0 })} Kč
                      {d.correctionNeeded && d.status === "pending" && d.refundedCzk >= d.amountCzk && <span className="text-red-700"> · vráceno celé, doklad nevystavovat</span>}
                      {d.correctionNeeded && d.status === "pending" && d.refundedCzk < d.amountCzk && <span className="text-red-700"> · vráceno {d.refundedCzk} Kč: doklad vystavte jen na zbytek</span>}
                      {d.correctionNeeded && d.status !== "pending" && <span className="text-red-700"> · vratka: vystavit opravný doklad (vráceno {d.refundedCzk} Kč)</span>}
                      {d.overdue && !d.correctionNeeded && <span className="text-red-700"> · po lhůtě</span>}
                    </p>
                    <p className="text-sm sm:text-xs text-gray-700 sm:text-gray-500">{d.description}</p>
                    <p className="text-sm sm:text-xs text-gray-700 sm:text-gray-500">
                      Zaplaceno {new Date(d.paidAt).toLocaleDateString("cs-CZ")} · základ {d.baseCzk.toLocaleString("cs-CZ", { minimumFractionDigits: 2 })} Kč + DPH 21 % {d.vatCzk.toLocaleString("cs-CZ", { minimumFractionDigits: 2 })} Kč
                    </p>
                    <p className="text-sm sm:text-xs text-gray-700 sm:text-gray-500">
                      {d.billing?.company && d.billing?.name ? d.billing.name + " · " : ""}{d.billing?.email}{addr ? " · " + addr : ""}{idsLine(d.billing) ? " · " + idsLine(d.billing) : ""}
                    </p>
                    {icoMissing(d.billing) && <p className="text-sm sm:text-xs text-brand-accentDark">Chybí IČO: zákazník nakupuje na firmu. Dohledej ho v ARES (Caflou).</p>}
                  </div>
                  {d.correctionNeeded && d.status === "pending" && d.refundedCzk >= d.amountCzk ? (
                    <button onClick={() => dokladVoid(d.id)} className="h-8 px-3 rounded-full border border-brand-inkSoft/50 text-sm sm:text-xs shrink-0">Uzavřít bez dokladu</button>
                  ) : d.correctionNeeded && d.status !== "pending" ? (
                    <button onClick={() => dokladAction(d.id, "correction_done")} className="h-8 px-3 rounded-full border border-brand-inkSoft/50 text-sm sm:text-xs shrink-0">Opravný doklad vystaven</button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href="https://app.caflou.cz/login"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-8 px-3 rounded-md border border-gray-900 text-gray-900 text-sm sm:text-xs inline-flex items-center hover:bg-gray-50"
                      >
                        Vystavit fakturu
                      </a>
                      <button onClick={() => dokladAction(d.id, "issued")} className="h-8 px-3 text-sm sm:text-xs hover:bg-black btn-primary">Vystaveno</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {doklady.done.length > 0 && (
            <details className="mt-3 text-sm sm:text-xs text-gray-700 sm:text-gray-500">
              <summary className="cursor-pointer">Naposledy vystavené ({doklady.done.length})</summary>
              <div className="mt-2 space-y-1">
                {doklady.done.map((d) => (
                  <div key={d.id} className="flex items-center justify-between gap-3">
                    <span>{d.billing?.company || d.billing?.name || "—"} · {d.amountCzk.toLocaleString("cs-CZ", { minimumFractionDigits: d.amountCzk % 1 ? 2 : 0 })} Kč · {d.invoiceNumber || "bez čísla"}
                      {d.invoiceUrl && (
                        <>
                          {" · "}
                          <a href={d.invoiceUrl} target="_blank" rel="noopener noreferrer" className="underline">Otevřít fakturu</a>
                        </>
                      )}
                    </span>
                    <button onClick={() => dokladAction(d.id, "reopen")} className="underline shrink-0">Vrátit do fronty</button>
                  </div>
                ))}
              </div>
            </details>
          )}
        </div>
      )}

      {isAdmin && (
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="font-medium mb-1">Dárkové poukazy</p>
          <p className="text-sm sm:text-xs text-gray-700 sm:text-gray-500 mb-3">
            Zaplacené poukazy z /poukazy. Obdarovaný si poukaz uplatní sám na stránce kurzů (kód); tady ho můžeš označit jako uplatněný ručně.
          </p>
          {vouchers.length === 0 && <p className="text-base sm:text-sm text-gray-600 sm:text-gray-400">Zatím žádné poukazy.</p>}
          <div className="space-y-2">
            {vouchers.map((v) => (
              <div key={v.id} className="border border-gray-100 rounded-md p-3 text-base sm:text-sm flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <p className="font-medium">
                    {v.code} <span className={v.status === "active" ? "text-green-700" : "text-gray-600 sm:text-gray-400"}>· {v.status === "active" ? (new Date(v.expiresAt) < new Date() ? "propadlý" : "aktivní") : "uplatněný"}</span>
                  </p>
                  <p className="text-sm sm:text-xs text-gray-700 sm:text-gray-500">
                    {v.courseTitle} · {v.people} os.{v.castingCount > 0 ? " · odlitky: " + v.castingCount : ""} · {v.amountCzk} Kč · platí do {new Date(v.expiresAt).toLocaleDateString("cs-CZ")}
                  </p>
                  <p className="text-sm sm:text-xs text-gray-700 sm:text-gray-500">
                    Kupující: {v.buyerName}, {v.buyerEmail}{v.buyerPhone ? ", tel. " + v.buyerPhone : ""}{v.recipientName ? " · pro: " + v.recipientName : ""}{v.bookingId ? " · pevný termín" : ""}
                  </p>
                  {v.bookingId && (
                    <p className="text-sm sm:text-xs text-gray-700 sm:text-gray-500">
                      Kontakt na obdarovaného: {[v.recipientEmail, v.recipientPhone].filter(Boolean).join(", ") || "zatím nemáme (změny půjdou kupujícímu)"}
                    </p>
                  )}
                </div>
                <div className="flex gap-2 flex-wrap">
                  <a href={"/api/vouchers/pdf?id=" + v.id} target="_blank" rel="noreferrer" className="h-8 px-3 rounded-full border border-brand-inkSoft/50 text-sm sm:text-xs inline-flex items-center">
                    Stáhnout PDF
                  </a>
                  <button onClick={() => resendVoucher(v.id, v.buyerEmail)} className="h-8 px-3 rounded-full border border-brand-inkSoft/50 text-sm sm:text-xs">
                    Poslat znovu
                  </button>
                  <button onClick={() => setVoucherStatus(v.id, v.status === "active" ? "redeemed" : "active")} className="h-8 px-3 rounded-full border border-brand-inkSoft/50 text-sm sm:text-xs">
                    {v.status === "active" ? "Označit jako uplatněný" : "Vrátit mezi aktivní"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      </div>
      <div className="order-1 space-y-6 min-w-0">
      {view === "day" && (
        <>
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <p className="font-medium mb-3">Rozpis {fmt(anchor)}</p>
            {windowsOnDate(bookings, date).map((w, i) => (
              <p key={i} className="mb-2 text-sm sm:text-xs rounded-md bg-gray-100 border border-gray-200 text-gray-600 px-2 py-1">
                {w.kind === "cleanup" ? "Probíhá úklid" : "Příprava"} ateliéru {w.start}–{w.end}
                {isAdmin ? " — jako admin můžeš rezervovat i tak." : " — rezervovat lze jen stoly."}
              </p>
            ))}
            <div className="space-y-2.5">
              {(["atelier", "klubovna"] as ResourceId[]).map((r) =>
                confirmedByResourceToday[r].length > 0 ? (
                  <div key={r} className="flex items-center gap-3">
                    <div className="w-24 shrink-0 text-base sm:text-sm font-medium">{RESOURCE_LABELS[r]}</div>
                    <div className="relative flex-1 h-7 bg-cal-free rounded-md">
                      {confirmedByResourceToday[r].map((b) => (
                        <button
                          key={b.id}
                          onClick={() => setDetailBooking(b)}
                          className="absolute top-0 bottom-0 bg-gray-200 rounded-md text-xs sm:text-[11px] text-gray-700 sm:text-gray-500 flex items-center px-1.5 overflow-hidden whitespace-nowrap hover:opacity-80"
                          style={{ left: `${pct(b.startTime)}%`, width: `${pct(b.endTime) - pct(b.startTime)}%` }}
                          title={`${b.title} ${b.startTime}–${b.endTime} — klik pro detail`}
                        >
                          {b.title}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null
              )}
              {PHYSICAL_RESOURCES.map((r) => (
                <div key={r} className="flex items-center gap-3">
                  <div className="w-24 shrink-0 text-base sm:text-sm">{RESOURCE_LABELS[r]}</div>
                  <div className="relative flex-1 h-7 bg-cal-free rounded-md">
                    {confirmedByResourceToday[r].map((b) => (
                      <button
                        key={b.id}
                        onClick={() => setDetailBooking(b)}
                        className="absolute top-0 bottom-0 bg-cal-taken rounded-md text-xs sm:text-[11px] text-brand-ink flex items-center px-1.5 overflow-hidden whitespace-nowrap hover:opacity-80"
                        style={{ left: `${pct(b.startTime)}%`, width: `${pct(b.endTime) - pct(b.startTime)}%` }}
                        title={`${b.title} ${b.startTime}–${b.endTime} — klik pro detail`}
                      >
                        {b.title}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={createBooking} className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
            <p className="font-medium">Nová rezervace ({fmt(anchor)})</p>
            <label className="block text-base sm:text-sm">
              Kategorie
              <select
                className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as "pronajem" | "kurz" }))}
              >
                <option value="pronajem">Pronájem</option>
                <option value="kurz">Kurz</option>
              </select>
            </label>
            {form.category === "kurz" && (
              <CourseTypeField
                value={form.courseType}
                onPick={(t) => setForm((f) => ({ ...f, courseType: t, title: nextTitleForType(f.title, t) }))}
              />
            )}
            <div className="grid grid-cols-2 gap-3">
              <label className="text-base sm:text-sm">
                Místo
                <select
                  className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                  value={form.resource}
                  onChange={(e) => setForm((f) => ({ ...f, resource: e.target.value as ResourceId }))}
                >
                  {RESOURCE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-base sm:text-sm">
                Kdo / co
                <input
                  required
                  list="dayform-member-suggestions"
                  className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                  value={form.title}
                  onChange={(e) => onTitleChange(e.target.value)}
                  placeholder="Jméno nebo název akce"
                />
                <datalist id="dayform-member-suggestions">
                  {members.map((m) => (
                    <option key={m.id} value={m.name} />
                  ))}
                </datalist>
              </label>
              <label className="text-base sm:text-sm">
                Od
                <input
                  type="time"
                  className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                  value={form.startTime}
                  onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
                />
              </label>
              <label className="text-base sm:text-sm">
                Do
                <input
                  type="time"
                  className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                  value={form.endTime}
                  onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
                />
              </label>
            </div>

            {showQuickBlocks && (
              <div className="flex flex-wrap gap-2">
                {twoHourBlocks().map((b) => (
                  <button
                    type="button"
                    key={b.start}
                    onClick={() => setForm((f) => ({ ...f, startTime: b.start, endTime: b.end }))}
                    className={`h-8 px-2.5 rounded-md border text-sm sm:text-xs ${
                      form.startTime === b.start && form.endTime === b.end
                        ? "border-gray-800 font-medium"
                        : "border-gray-300 text-gray-700 sm:text-gray-500"
                    }`}
                  >
                    {b.start}–{b.end}
                  </button>
                ))}
              </div>
            )}

            {form.category === "kurz" && (
              <div className="grid grid-cols-2 gap-3">
                <label className="text-base sm:text-sm">
                  Kapacita
                  <input
                    type="number"
                    min={1}
                    className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                    value={form.capacity}
                    onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
                    placeholder="např. 8"
                  />
                </label>
                <label className="text-base sm:text-sm">
                  Cena (Kč/os.)
                  <input
                    type="number"
                    min={0}
                    className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                    value={centralCoursePrice(form.courseType) ?? form.price}
                    disabled={centralCoursePrice(form.courseType) !== null}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="nepovinné"
                  />
                </label>
              </div>
            )}

            <label className="block text-base sm:text-sm">
              Kontakt (pro upozornění, nepovinné)
              <input
                className="mt-1 w-full h-10 border border-brand-inkSoft/60 rounded-md px-2"
                value={form.requesterContact}
                onChange={(e) => setForm((f) => ({ ...f, requesterContact: e.target.value }))}
                placeholder="e-mail nebo telefon"
              />
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <button className="h-10 px-4 text-base sm:text-sm btn-primary">Zapsat rezervaci</button>
              {savedInfo && (
                <p role="status" className="text-base sm:text-sm text-green-700">
                  ✓ {savedInfo}
                </p>
              )}
            </div>
          </form>
        </>
      )}

      {view === "week" && (
        <div className="sm:hidden space-y-3">
          {Array.from({ length: 7 }).map((_, i) => {
            const d = addDays(startOfWeekMon(anchor), i);
            const all = PHYSICAL_RESOURCES.map((r) => ({ r, c: weekCell(r, i) })).filter(({ c }) => c.eff.kind !== "free" || c.prepLocked);
            // Když je celý ateliér obsazený stejně (akce na celý ateliér), ukážeme jeden řádek místo pěti.
            const whole =
              all.length === PHYSICAL_RESOURCES.length &&
              all.every(({ c }) => c.cellText === all[0].c.cellText && c.eff.kind === all[0].c.eff.kind);
            const rows = whole ? [{ r: all[0].r, c: all[0].c, label: "Celý ateliér" }] : all.map((x) => ({ ...x, label: RESOURCE_LABELS[x.r] }));
            return (
              <section key={i} className="bg-white border border-gray-200 rounded-xl p-4">
                <button onClick={() => goto("day", d)} className="flex w-full items-center justify-between text-left text-lg font-medium h-10">
                  <span>{DAY_NAMES_MON_FIRST[i]} {d.getDate()}. {d.getMonth() + 1}.</span>
                  <span className="text-sm text-gray-600 font-normal">Otevřít den ›</span>
                </button>
                {rows.length === 0 ? (
                  <p className="text-base text-gray-600 pb-1">Vše volno</p>
                ) : (
                  <ul className="space-y-2 pt-1">
                    {rows.map(({ r, c, label }) => (
                      <li key={r}>
                        <button
                          onClick={c.onClick}
                          className={`flex w-full items-center justify-between gap-3 rounded-md px-3 min-h-[44px] text-base text-left ${
                            c.prepLocked ? "bg-cal-prep text-gray-700" : cellClasses(c.eff.kind)
                          }`}
                        >
                          <span>{label}</span>
                          <span className="font-medium">{c.cellText}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}

      {view === "week" && (
        <div className="hidden sm:block bg-white border border-gray-200 rounded-xl p-5 overflow-x-auto">
          <table className="w-full text-base sm:text-sm border-collapse min-w-[640px]">
            <thead>
              <tr>
                <th className="text-left text-sm sm:text-xs text-gray-600 sm:text-gray-400 font-normal pb-2 w-28">Místo</th>
                {Array.from({ length: 7 }).map((_, i) => {
                  const d = addDays(startOfWeekMon(anchor), i);
                  return (
                    <th key={i} className="text-sm sm:text-xs text-gray-600 sm:text-gray-400 font-normal pb-2">
                      <button onClick={() => goto("day", d)} className="hover:text-gray-800">
                        {DAY_NAMES_MON_FIRST[i]} {d.getDate()}.
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {PHYSICAL_RESOURCES.map((r) => (
                <tr key={r}>
                  <td className="text-base sm:text-sm py-1 pr-2 whitespace-nowrap">{RESOURCE_LABELS[r]}</td>
                  {Array.from({ length: 7 }).map((_, i) => {
                    const { eff, prepLocked, cellText, hoverTitle, onClick } = weekCell(r, i);
                    return (
                      <td key={i} className="p-1">
                        <button
                          onClick={onClick}
                          title={hoverTitle}
                          className={`w-full h-10 rounded-md text-xs sm:text-[11px] px-1 flex items-center justify-center text-center overflow-hidden ${
                            prepLocked ? "bg-cal-prep text-gray-700 sm:text-gray-500" : cellClasses(eff.kind)
                          }`}
                        >
                          <span className="truncate">{cellText}</span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(view === "month" || view === "quarter" || view === "year") && (
        <div
          className={`grid gap-4 ${
            view === "month" ? "grid-cols-1" : view === "quarter" ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
          }`}
        >
          {(() => {
            const count = view === "month" ? 1 : view === "quarter" ? 3 : 12;
            const startMonth = view === "quarter" ? Math.floor(anchor.getMonth() / 3) * 3 : anchor.getMonth();
            const months = Array.from({ length: count }).map((_, i) => {
              const d = new Date(anchor.getFullYear(), startMonth + i, 1);
              return { year: d.getFullYear(), month: d.getMonth() };
            });
            return months.map(({ year, month }) => (
              <div key={`${year}-${month}`} className="bg-white border border-gray-200 rounded-xl p-4">
                <p className="text-sm sm:text-xs font-medium text-gray-600 mb-1.5">
                  {MONTH_NAMES[month]} {year}
                </p>
                <div className="grid grid-cols-7 gap-1 mb-1">
                  {DAY_NAMES_MON_FIRST.map((n) => (
                    <div key={n} className="text-center text-xs sm:text-[11px] text-gray-600 sm:text-gray-400">
                      {n[0]}
                    </div>
                  ))}
                </div>
                <div className="space-y-1">
                  {monthMatrix(year, month).map((week, wi) => (
                    <div key={wi} className="grid grid-cols-7 gap-1">
                      {week.map((d, di) => {
                        if (!d) return <div key={di} />;
                        const dISO = iso(d);
                        let kind: Effective["kind"] | "mixed" = "free";
                        let title = "";
                        if (filterResource === "summary") {
                          const statuses = PHYSICAL_RESOURCES.map((r) => effectiveStatus(r, dISO, bookings).kind);
                          const freeCount = statuses.filter((k) => k === "free").length;
                          title = `${freeCount} / ${PHYSICAL_RESOURCES.length} volno`;
                          kind = freeCount === PHYSICAL_RESOURCES.length ? "free" : freeCount === 0 ? "confirmed" : "pending";
                        } else {
                          const eff = effectiveStatus(filterResource, dISO, bookings);
                          kind = eff.kind;
                          title =
                            eff.kind === "confirmed"
                              ? eff.items.map((b) => `${b.title} ${b.startTime}–${b.endTime}`).join(", ")
                              : eff.kind === "blocked"
                              ? `Blokováno (${RESOURCE_LABELS[eff.by.resource]} ${eff.by.startTime}–${eff.by.endTime})`
                              : eff.kind === "pending"
                              ? "Čeká na schválení"
                              : "volno";
                        }
                        return (
                          <button
                            key={di}
                            onClick={() => {
                              if (view === "month") {
                                setSelectedDay(dISO);
                                return;
                              }
                              if (filterResource !== "summary") {
                                const eff = effectiveStatus(filterResource, dISO, bookings);
                                if (eff.kind === "confirmed" && eff.items.length === 1) {
                                  setDetailBooking(eff.items[0]);
                                  return;
                                }
                if (eff.kind === "confirmed" && eff.items.length > 1) {
                  setPickItems(eff.items);
                  return;
                }
                                if (eff.kind === "blocked") {
                                  setDetailBooking(eff.by);
                                  return;
                                }
                              }
                              setQuickAdd({
                                resource: filterResource === "summary" ? "stul1" : filterResource,
                                date: dISO,
                              });
                            }}
                            title={title}
                            aria-label={`${d.getDate()}. ${month + 1}. ${title}`}
                            aria-pressed={view === "month" ? dISO === selectedDay : undefined}
                            className={`${view === "month" ? "h-12 sm:h-16 lg:h-20 flex-col gap-0.5" : "aspect-square"} rounded-sm text-[10px] sm:text-xs flex items-center justify-center ${view === "month" && dISO === selectedDay ? "ring-2 ring-brand-sea ring-offset-1" : ""} ${cellClasses(
                              kind as Effective["kind"]
                            )}`}
                          >
                            {view === "year" ? "" : <span className={view === "month" ? "text-base sm:text-lg font-medium" : ""}>{d.getDate()}</span>}
                            {view === "month" && kind !== "free" && <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-brand-ink/60" />}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            ));
          })()}
        </div>
      )}

      {view === "month" && (() => {
        const dayBookings = bookings
          .filter((b) => b.date === selectedDay && b.status !== "rejected")
          .sort((a, b) => (a.startTime < b.startTime ? -1 : 1));
        const sel = new Date(selectedDay + "T12:00:00");
        const dayIdx = (sel.getDay() + 6) % 7;
        return (
          <section aria-live="polite" className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5">
            <h2 className="text-lg font-medium mb-2">
              {DAY_NAMES_MON_FIRST[dayIdx]} {sel.getDate()}. {sel.getMonth() + 1}. {sel.getFullYear()}
            </h2>
            {dayBookings.length === 0 ? (
              <p className="text-base text-gray-700 mb-3">Volno celý den.</p>
            ) : (
              <ul className="space-y-2 mb-3">
                {dayBookings.map((b) => (
                  <li key={b.id}>
                    <button
                      onClick={() => setDetailBooking(b)}
                      className={`flex w-full items-center justify-between gap-3 rounded-md px-3 min-h-[44px] text-base text-left ${
                        b.status === "pending" ? "bg-cal-pending text-cal-pendingInk" : "bg-cal-taken text-brand-ink"
                      }`}
                    >
                      <span>
                        {b.title} <span className="text-sm opacity-80">· {RESOURCE_LABELS[b.resource]}</span>
                      </span>
                      <span className="font-medium whitespace-nowrap">
                        {b.status === "pending" ? "čeká · " : ""}
                        {b.startTime}–{b.endTime}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setQuickAdd({ resource: filterResource === "summary" ? "stul1" : filterResource, date: selectedDay })}
                className="h-11 px-4 text-base btn-primary"
              >
                Přidat rezervaci
              </button>
              <button
                onClick={() => goto("day", sel)}
                className="h-11 px-4 rounded-full border border-brand-inkSoft/50 text-base text-gray-800 hover:bg-gray-50"
              >
                Otevřít den
              </button>
            </div>
          </section>
        );
      })()}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm sm:text-xs text-gray-700 sm:text-gray-500">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 shrink-0 rounded-sm bg-cal-free inline-block" /> volno
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 shrink-0 rounded-sm bg-cal-taken inline-block" /> rezervováno
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 shrink-0 rounded-sm bg-cal-pending inline-block" /> čeká na schválení
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 shrink-0 rounded-sm bg-gray-200 inline-block" /> blokováno jiným místem
        </span>
      </div>

      </div>
      </div>

      {quickAdd && (
        <QuickAddModal
          isAdmin={isAdmin}
          memberName={session.name}
          memberEmail={session.email}
          resource={quickAdd.resource}
          date={quickAdd.date}
          members={members}
          onClose={() => setQuickAdd(null)}
          onSaved={load}
          onOpenDay={() => {
            goto("day", new Date(quickAdd.date));
            setQuickAdd(null);
          }}
        />
      )}

      {detailBooking && (
        <BookingDetailModal booking={detailBooking} onClose={() => setDetailBooking(null)} onSaved={load} />
      )}

          {pickItems && (
            <BookingPickerModal
              items={pickItems}
              onClose={() => setPickItems(null)}
              onPick={(b) => {
                setPickItems(null);
                setDetailBooking(b);
              }}
            />
          )}

      {showMembers && (
        <MembersPanel
          onClose={() => {
            setShowMembers(false);
            loadMemberRequests();
          }}
        />
      )}
      {showEmails && <EmailsPanel onClose={() => setShowEmails(false)} />}
      {showPromo && <PromoAdmin onClose={() => setShowPromo(false)} />}
      {showOrders && (
        <OrdersPanel
          onClose={() => setShowOrders(false)}
          onOpenTerm={(id) => {
            const b = bookings.find((x) => x.id === id);
            if (b) {
              setShowOrders(false);
              setDetailBooking(b);
            }
          }}
        />
      )}
      {showReferral && <ReferralStatsPanel onClose={() => setShowReferral(false)} />}

    {toastMsg && (
        <div role="status" className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[60] text-base sm:text-sm px-4 py-2 shadow-lg btn-primary">
          {toastMsg}
        </div>
      )}
      </main>
  );
}
