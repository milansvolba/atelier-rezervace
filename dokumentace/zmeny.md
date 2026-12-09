# Novinky a změny

Průběžný log — nejnovější nahoře. Každý záznam: datum, co se změnilo, proč/kontext, kde (web / rezervace / obojí).

Historie do 13. 8. 2026 je zpětně sepsaná souhrnně (podle dokončených úkolů), jednotlivé dřívější kommity a přesné časy viz historie repozitáře na GitHubu.

---

## 2026-12-09 — Veřejný kalendář pro zákazníky: větší měsíc a box vybraného dne (PR čeká na sloučení Milanem)
- **Proč:** zákaznické stránky mají mít stejný nový design a stejný vzor jako admin (měsíc nahoře, vybraný den pod ním), s velkými ovladači pro mobil.
- **Co:** měsíc je širší (až 576 px) a buňky větší (48 až 56 px, číslo 16 px). Klepnutí na den ho vybere a pod mřížkou se ukáže box: „Dopoledne (8–12 h): volno / rezervováno / čeká na schválení“, „Odpoledne (12–20 h): …“ a zlaté tlačítko „Požádat o rezervaci na tento den“ (otevře formulář s předvyplněným dnem jako dřív). Minulé dny jsou vybratelné, box řekne „Tento den už uplynul.“ Stav není jen barvou: je i v textu boxu a v popisku buňky. Větší přepínač Týden/Měsíc/Kvartál/Rok, šipky (44 px) a tlačítka. Opravena tenká svislá čára uprostřed dnů (půlky dne se nedotýkaly). Týden, Kvartál a Rok se chovají jako dřív (klepnutí na den rovnou otevře formulář).
- **Bezpečnost (posouzeno):** beze změny. Veřejný kalendář dál dostává ze serveru jen obsazenost (bez názvů a kontaktů), box ukazuje jen stav dopoledne a odpoledne. Žádné nové API, formulář a jeho ověření na serveru beze změny.
- **Ověřeno:** v prohlížeči s napodobeným API na 360 a 1280 px: nic nepřetéká, box ukazuje správný stav, čára zmizela. Na skutečném telefonu zatím ne.

## 2026-12-08 — Admin: měsíc jako výchozí pohled + box vybraného dne, širší kalendář na monitoru, větší menu v hlavičce (PR čeká na sloučení Milanem)
- **Proč:** návrh UX (vzor „měsíční mřížka nahoře, seznam vybraného dne pod ní“: Mantine MobileMonthView, LG kalendář, Google Calendar) a pravidlo čitelnosti v DESIGN.md.
- **Co:** admin se otevírá na měsíci. Klepnutí na den ho vybere (zvýrazněný rámeček) a pod mřížkou se ukáže box dne: seznam rezervací s časem a místem (klepnutí = detail), tlačítka „Přidat rezervaci“ a „Otevřít den“; prázdný den = „Volno celý den.“ Obsazený den má kromě barvy i tečku (stav není jen barvou) a buňka má popisek pro čtečky. Buňky měsíce jsou na mobilu 48 px, na monitoru až 80 px. Na velmi širokém monitoru (od 1536 px) jsou karty vpravo (Žádosti, Doklad, Poukazy…) ve dvou sloupcích. Menu v hlavičce zákaznických stránek (Rezervace, Kurzy, Přihlásit): 18 px na mobilu, výška 44 px, tmavší text.
- **Bezpečnost (posouzeno):** beze změny oprávnění. Jen zobrazení dat, která prohlížeč už dostal (server dál filtruje: veřejnost vidí jen obsazenost, přihlášení vše); žádné nové API, žádné nové vstupy, uložení rezervace jde přes stejnou cestu a ověření na serveru. Veřejný kalendář a platby nedotčeny.
- **Ověřeno:** v prohlížeči s napodobeným API na 360, 768, 1280 a 1700 px: nic nepřetéká, box dne ukazuje rezervaci, dva sloupce karet na 1700 px. Na skutečném telefonu zatím ne.

## 2026-12-08 — Admin na mobilu: týden jako přehled po dnech (PR čeká na sloučení Milanem)
- **Proč:** týdenní tabulka (7 úzkých sloupců) se na mobilu musela posouvat do strany a těžko se četla. Podle doporučení pro mobilní tabulky (Nielsen Norman Group, Smashing Magazine: místo tabulky seznam, ukázat jen to podstatné) se na mobilu ukazuje seznam dnů.
- **Co:** na mobilu (pod 640 px) pohled Týden = karta pro každý den, v ní jen obsazená místa s časem (volné se nevypisují, prázdný den = „Vše volno“; akce na celý ateliér = jeden řádek „Celý ateliér“). Klepnutí na řádek dělá totéž co dřív na buňku tabulky; „Otevřít den“ přepne na denní pohled. Řádky jsou aspoň 44 px vysoké, písmo 16 px. Na monitoru zůstává tabulka beze změny.
- **Ověřeno:** v prohlížeči s napodobeným API na 360 px (bez vodorovného posouvání) a 1280 px (tabulka beze změny). Na skutečném telefonu zatím ne.

## 2026-12-08 — Admin na mobilu: menu Správa se vejde na displej a je větší (PR čeká na sloučení Milanem)
- **Proč:** rozbalené menu Správa bylo na mobilu uříznuté vlevo (nešly přečíst názvy) a písmo v horním pruhu bylo pro Milana špatně čitelné.
- **Co:** na mobilu se menu roztáhne přes šířku displeje a má větší písmo i řádky; pruh Den/Týden/Měsíc…, jméno, Správa a Odhlásit mají větší písmo a tmavší barvu. Na monitoru beze změny.
- **Doplněno (PR #92):** na mobilu větší a tmavší písmo v celém adminu (kalendář mimo malé buňky, seznamy, okna Objednávky, E-maily, Slevové kódy, formuláře): text-xs → text-sm, text-sm → text-base, světle šedá → tmavší; na monitoru beze změny. Legenda pod kalendářem se zalamuje. Pravidlo zapsáno v DESIGN.md 6.7.
- **Ověřeno:** v prohlížeči s napodobeným API na šířce 360 px (hlavní strana, Měsíc, Den, okna Objednávky, E-maily, Slevové kódy: nic nepřetéká) a 1280 px (beze změny). Na skutečném telefonu zatím ne.

## 2026-12-08 — Admin: viditelné potvrzení po zapsání rezervace (PR čeká na sloučení Milanem)
- **Proč:** Milan po zapsání rezervace neviděl žádné potvrzení. Dosavadní hláška „Termín uložen“ byla jen malá a na 4 s dole uprostřed obrazovky, daleko od tlačítka a při neodmítnutých cookies pod cookie lištou.
- **Co:** vedle tlačítka „Zapsat rezervaci“ se na 8 s ukáže zelené „✓ Uloženo: název (datum, čas)“; dolní hláška je výš a nad cookie lištou. Ukládání ani databáze beze změny.
- **Ověřeno:** v prohlížeči s napodobeným API (denní pohled, zápis rezervace): potvrzení se ukáže i hláška dole. Skutečné uložení na živých datech neověřeno.

## 2026-12-08 — Rezervační aplikace v designu webu, část 2: admin, členství, poděkování (PR čeká na sloučení Milanem)
- **Co:** jen vzhled. Žlutá/oranžová (amber) v adminu a na zákaznických stránkách nahrazena paletou webu (jemný zlatý podklad, tmavě zlatý text, zlatý odznak s tmavě modrým textem). Modrá a fialová (přihlášky, štítek kurz/poukaz v Objednávkách) nahrazena petrolejovou a zlatou. Červená (chyby, storno) a zelená (úspěch) zůstaly, mají funkční význam. Tlačítko „Otevřít a schválit“ a tlačítka na stránce poděkování mají kulatý tvar jako ostatní.
- **Ověřeno:** `tsc` bez chyb; prohlížeč s napodobeným API: `/admin` (kalendář, žádosti), okna Objednávky, E-maily, Slevové kódy, Účty, `/clenstvi`, `/dekujeme`; bez vodorovného přetékání. Okna z menu Správa jen na šířce 1280 px; mobil jen hlavní strana adminu, členství a poděkování.

## 2026-12-08 — Rezervační aplikace v designu webu: zákaznické stránky + admin (PR čeká na sloučení Milanem)
- **Proč:** aplikace vypadala jinak než web (černá tlačítka, jiná šedá, jiné zaoblení, zelené a červené barvy kalendáře).
- **Co:** jen vzhled, texty beze změny (kromě věty pod kalendářem: už nezmiňuje „zelenou“, odkazuje na legendu). Zlatá tlačítka s tmavě modrým textem a pill tvarem (`.btn-primary`), obrysová tlačítka pill, pole s jemnějším okrajem, neutrální škála šedé a zaoblení (8/14 px) jako na webu, nadpisy Comfortaa, viditelný fokus (2 px petrolej). Kalendář veřejný i admin v nové paletě (volno / rezervováno / čeká / příprava), změněno 13 souborů.
- **Technicky:** `tailwind.config.ts` (tokeny `cal`, `gray`, `brand.accentHover/accentDark`, `borderRadius`), `app/globals.css`. Bez změny databáze, plateb a e-mailů.
- **Ověřeno:** `tsc` bez chyb; prohlížeč na 390 a 1280 px s napodobeným API: `/`, `/kurzy`, `/poukazy`, `/admin`, bez vodorovného přetékání. Neověřeno vizuálně: `/clenstvi`, `/dekujeme`, platební průchod. Barvy kalendáře ke schválení Milanem na náhledu PR.

## 2026-11-29 — Admin: okno Objednávky a menu Správa (PR #88, čeká na sloučení Milanem)
- **Proč:** objednávky byly rozházené (přihlášky v termínech, poukazy v boxu), chybělo jedno místo s kontakty a akcemi. Horní lišta admina zabírala moc místa.
- **Co:** okno **Objednávky** (jen admin, jen čtení dat): online zaplacené kurzy a poukazy, ne členství. Filtry Aktivní / Archiv / Vše, kurzy / poukazy, hledání. Detail: kontakt, adresa, termín, přihláška, poukaz, doklad. Akce: napsat e-mail, zavolat, otevřít termín, platba ve Stripe, u poukazu PDF / poslat znovu / uplatnit, u přihlášky storno s vratkou (stejné API jako v detailu termínu). Archiv = kurz po termínu, stornovaný nebo se smazaným termínem, poukaz uplatněný, propadlý, nebo plně vrácená platba.
- **Technicky:** `GET /api/admin/objednavky`, `lib/orders.ts` (jen SELECT z `payments` + přihlášky, termíny, poukazy), `components/OrdersPanel.tsx`. Bez změny databáze.
- **Menu Správa ▾** v horní liště: Objednávky, Účty (s odznakem žádostí), E-maily, Slevové kódy, Odkud nás znají, Ceník. Jméno přihlášeného a Odhlásit zůstávají venku.
- **Ověřeno:** SELECT na produkční databázi (jen čtení, vrátil skutečné objednávky), UI v prohlížeči na 390 a 1280 px s napodobeným API (menu, filtry, rozbalení, archiv, bez vodorovného přetékání). Po sloučení čeká na pohled Milana na živých datech.

## 2026-11-29 — Reference a recenze: přejmenování stránky + první recenze z Google Map (web)

Stránka `/reference` se jmenuje „Reference a recenze“ (štítek, titulek, patička, odkazy „Všechny reference a recenze“ na Kurzech); adresa zůstává. `inc/content.php`: karet referencí je až 6 (dřív 4), nový volitelný klíč `testimonialN_url` = odkaz „Recenze na Google Mapách ›“ pod kartou. `reference.php`: zlatá karta „Napište nám recenzi“ (klíč `reference_google_url` = přímý odkaz na psaní recenze, zatím odkaz na kartu ateliéru na Google Mapách). Přidána recenze Štefana K. (karta 5, celý text z Google Map se souhlasem). Richard N. (jen hvězdy, bez textu) nepřidán. Nasazeno ručně přes FTP (`content.php`, `reference.php`, `styles.css`, `data/content.json`), ověřeno naživo na počítači i mobilu. Texty jsou návrh ke schválení. Pozn.: `admin.php` má pole jen pro reference 1–4, 5 a 6 se upravují přímo na stránce.

## 2026-11-24 — Kurzy: třetí box „Extra workshop“ (Krmítka), sám zmizí 11. 12. ve 14:00 (web)

Na `/kurzy` je pod dvěma kurzy široký zlatý box s fotkou, štítkem „Extra workshop“, cenou a volnými místy z `/api/courses` (hledá termín s „krmítk“ v názvu). Zobrazuje se jen do 11. 12. 2026 14:00 (pražský čas), pak zmizí sám. Plný termín = místo tlačítka „Termín je plný“. Texty `krmbox_*` a fotka `krmitka_hero_image` jsou editovatelné. Soubory: `kurzy.php`, `styles.css` (sekce „Kurzy: třetí box“). Ověřeno naživo na počítači i mobilu (390 px, bez vodorovného posunu). Texty jsou návrh ke schválení. Nápad: obecné automatické vypsání jednorázových workshopů z rezervačního systému (zatím jen Krmítka natvrdo).

## 2026-11-23 (večer) — Logo v2 uloženo v repu: `brand/logo/` (dokumentace)
Do repa přidána složka `brand/logo/` se 7 vektorovými soubory v `svg/` (logo vedle sebe, pod sebou a samostatný symbol, každé černé a bílé, plus oříznutá webová varianta `logo-web-cerne.svg`; průhledné pozadí) a `README.md` s tím, který soubor kdy použít, a stručnými pravidly loga (ochranná zóna 1 L, minima, co nedělat). Průhledná PNG a vektorová PDF zatím nejsou (Milan: počká, doplní se později ze SVG). Soubory jsou vektorové kopie z designového plátna loga (ověřeno: SVG jsou platná a vykreslení sedí). Originální exporty zůstávají na Milanově počítači (`CLAUDOVO/logo-nove`); při rozdílu mají přednost. Nic na webu ani v rezervacích se tím nemění (starší `public/logo.png` a `lib/voucher-assets/logo.png` zůstávají, výměna je samostatný krok). `DESIGN.md` 10.1 odkazuje na novou složku. Nápis v logu je „ATELIER“ bez čárky záměrně (Milan: chybělo dlouhé É a čárka by trčela nad horní hranu loga). Kde: repo (dokumentace).

---

## 2026-11-23 (odpoledne) — Skrytá stránka „Připravujeme“ s nezávaznou předběžnou přihláškou (web)
Nový soubor `www/pripravujeme.php` (adresa `/pripravujeme`), nahraný přes FTP. **Skrytá**: mimo menu, mimo `sitemap.xml`, s `noindex, nofollow` (před zveřejněním odebrat řádek `<meta name="robots">` a přidat adresu do sitemapy). Čtyři karty (návrh textů ke schválení): Mystery workshop, Valentýnský diptich (reliéf pro pár), Dárek pro maminku (Den matek 9. 5. 2027), Večer s kresbou. Karty se berou z pole `$napady` (nová karta = nový řádek v `$napady` a v `$optLabels`), texty jdou upravit inline přes `t()` (klíče `pripr_*`, `pripravujeme_*`), mřížka je po třech nebo po dvou podle počtu karet. Formulář (jméno, e-mail, workshop, počet osob, nepovinně preferovaný čas, honeypot) posílá zprávu „Předběžný zájem (stránka Připravujeme)“ na existující koncový bod `/api/contact-message`, takže rezervační systém se nemění. Ověřeno živě: stránka se vykreslí bez PHP chyb a obsahuje všechny čtyři karty i volby formuláře (načteno s parametrem `?cb=`, jinak WebFetch vrací starší uloženou verzi). Neověřeno: zobrazení na mobilu a skutečné odeslání formuláře. Kde: web. Podrobnosti a další kroky: `claude/pripravujeme-a-napady-2026-11-23.md` v projektu.

## 2026-11-23 (ráno) — Fotky lidí v kartách: ořez u hlavy, čtverec, zaoblené rohy

V `styles.css`: fotky v kartách dvousloupcové mřížky mají poměr 1:1 (dřív 3:2) a rohy 10 px. Petrova fotka se ukotví k hlavě (`img[src*="person_petr_photo"] { object-position: 50% 12% }`), Milanova k pravé straně (`72% 30%`); pravidlo se řídí názvem souboru, takže platí na všech stránkách, kde fotka je (O ateliéru, Kurzy, Krmítka), bez úprav stránek. Důvod: při 3:2 se na O ateliéru uřízlo čelo a vlasy. Poznámka: zdrojový soubor Petrovy fotky (1323×1580) je oříznutý těsně vpravo, širší původní fotka by pomohla. Na Kurzech má Petrova fotka vlastní rámeček bez zaoblení (522×623), zatím beze změny. Kde: web. Ověřeno živě na O ateliéru (456×456, ukotvení a zaoblení platí) a na Kurzech (ukotvení platí).

## 2026-11-22 (večer) — Nové logo na webu

`/www/images/logo.png` nahrazeno novým logem z brandových podkladů (`export/web/logo.png`, 705×160, 9,5 kB). Původní soubor zálohován (FTP plugin + `CLAUDOVO/logo-nove/puvodni-logo.png`); favicon beze změny. Poučení: u obrázků server nenastavuje dobu platnosti, prohlížeč si starý soubor pamatuje a po výměně je potřeba obnovit natvrdo (Cmd+Shift+R). Logo je v každé stránce napsané ručně bez verze v odkazu; verzování (`?v=filemtime`) zatím nepřidáno, Milan nechal bez změny. Sdílecí obrázky v `/images/og/` mají zatím staré logo. Kde: web. Ověřeno živě (server posílá nový soubor).

## 2026-11-21 — Workshop Krmítka: jednorázové kurzy bez skupinové slevy, landing page, cena 739 Kč (web + rezervace)
- **Landing page** `/workshop-krmitka` (hlavní web, jen na FTP, skrytá `noindex`, mimo menu a sitemap): záhlaví (desktop i mobil), kroky, ptáci, informace, časté otázky, tlačítko do rezervace (`/kurzy?termin=<id>`), náhled pro sdílení. Termín, cena a volná místa se berou živě z `/api/courses`. Texty jsou návrh ke schválení, upravitelné inline (klíče `krmitka_*`).
- **Rezervace, PR #85:** u jednorázových kurzů (typ „none“) se nepočítá množstevní sleva (server `computeOrder` s parametrem `groupDiscount` i průvodce), první krok je zjednodušený (bez poukazu, bez „Kurz na míru pro skupinu“, bez „Vybrat jiný termín“ při příchodu odkazem). Nový text `kurzy.step2.titleOneOff` („Kolik míst chcete rezervovat?“).
- **PR #86:** pod počtem míst u jednorázových kurzů už není věta o slevě (nový text `kurzy.step2.hintOneOff`).
- **PR #87:** v seznamu kurzů je u jednorázových kurzů jednotka ceny „/místo“ místo „/os.“ (nový text `kurzy.list.priceUnitOneOff`, upravitelný v administraci).
- **Přímo v databázi (ne v kódu):** u termínu Krmítek (`40da6428-c5fc-4489-93ea-0e73f8a1c4c1`, 11. 12. 2026) cena 399 → 689 → **739 Kč** (za skupinku včetně nápoje a DPH 21 %) a čas 12:00–21:00 → **16:00–19:00** (délka 3 hodiny). Původní 12:00–21:00 byla záměrná blokace ateliéru, Milan ji 21. 11. 2026 změnil na 3 hodiny.
- **Ověřeno na živém webu (počítač):** krok 2 jednorázového kurzu bez slev a poukazu, seznam kurzů „739 Kč/místo“, „16:00–19:00“, „Délka 3 hodiny“; běžný kurz Modelování hlavy beze změny („/os.“). Mobil v rezervační aplikaci neověřen (aplikaci nejde vložit do zkušebního rámečku). Vercel hlásil u větví ERROR (náhledy), produkční nasazení po každém sloučení bylo READY.
- **Zbývá:** u Krmítek obecný text „V ceně: … občerstvení po celou dobu kurzu“ v seznamu kurzů (sedí jen částečně), případně volitelné políčko „Otázka k počtu míst“ u termínu, grafika pro sociální sítě s cenou 739 Kč, před spuštěním odstranit `noindex` a přidat do `sitemap.xml`.

---

## 2026-11-19 — Příjemci e-mailů správy se nastavují v administraci (rezervace, PR ke schválení)
Komu chodí e-maily správy, se už nemění ve Vercelu, ale v administraci: **E-maily → záložka „Příjemci“**. Tři skupiny: **Upozornění pro správce** (nové žádosti, přihlášky, zaplacené a uplatněné poukazy, poptávky firem, upozornění na slevové kódy), **Podklady k dokladům** („Doklad k vystavení“) a **Zprávy z kontaktního formuláře** (bez vlastního nastavení chodí stejným lidem jako upozornění pro správce). Adresy se oddělují čárkou, změna platí hned, u každé skupiny je vidět, na koho e-maily chodí právě teď, a kdo ji naposledy upravil.

**Pojistka:** pole z administrace má přednost, ale když je prázdné (nebo se databáze nepodaří přečíst), použije se dosavadní proměnná ve Vercelu (`ADMIN_EMAILS`, `INVOICE_EMAILS`, `CONTACT_EMAILS`) a nakonec výchozí adresa v kódu, takže e-mail nikdy nezůstane bez příjemce. Do prvního uložení se tedy nic nezmění. Proměnné ve Vercelu lze ponechat jako zálohu.

Technicky: nová obecná tabulka `app_settings` (klíč → hodnota, kdo a kdy; vytvoří se sama jako ostatní tabulky), `lib/settings.ts` (čtení s pojistkou, uložení), `lib/recipients.ts` (čisté funkce: dělení a kontrola adres, nejvýš 10 adres na skupinu), API `GET/PUT /api/admin/nastaveni-emailu` (jen admin, kontrola původu požadavku), v `lib/email.ts` jsou konstanty příjemců nahrazené čtením z nastavení při každém odeslání. Lokálně ověřeno proti zkušební databázi: výchozí stav, přednost nastavení, kontakt sleduje správce, prázdné pole vrací zálohu, rozbitá databáze nic neshodí.

## 2026-11-18 — Administrace na mobilu a měsíční pohled (PR #83, čeká na sloučení Milanem)
- **Proč:** na telefonu byl kalendář až pod boxy (žádosti, nejbližší akce, doklady, poukazy), přitom přepínač měsíců je nahoře. Tlačítka u poukazů přetékala a byla useknutá. Měsíční pohled byl tak velký, že se i na velkém monitoru musel rolovat.
- **Co:** na mobilu je kalendář první, nad ním proužek „Čeká na vyřízení“ s odkazem dolů; tlačítka se zalamují (zrušeno `shrink-0`, které způsobovalo přetékání i na desktopu); horní lišta a přepínač se zalamují; buňky měsíce mají pevnou výšku místo čtverců.
- **Ověřeno:** Playwright s napodobeným API, šířky 390 a 1280 px, bez vodorovného přetékání, kalendář před boxy na mobilu, měsíc se vejde na monitor. Na živém webu čeká na pohled Milana. Další návrh (zatím neděláno): přilepit přepínač měsíců při rolování, přehlednější týdenní tabulka na mobilu.

---

## 2026-11-18 — Bezpečnost: drobné nálezy S-12, S-13, S-14 (web + rezervace)

Větev `bezpecnost-nizke-nalezy` (Pull request ke schválení Milanem).
- **S-14:** nový `/.well-known/security.txt` (kontakt pro nahlášení zranitelnosti, e-mail rezervace@, platí do 18. 11. 2027). Rezervace: `public/.well-known/security.txt` (PR). Hlavní web: `/www/.well-known/security.txt` nahrán přes FTP a ověřen živě (200). Před 18. 11. 2027 obnovit datum Expires.
- **S-12:** token kalendáře (`/api/calendar.ics`) se porovnává v konstantním čase (`timingSafeEqual`). Chování pro uživatele se nemění.
- **S-13:** projita celá historie repozitáře (466 commitů, všechny větve): žádné klíče, hesla ani připojovací řetězce. V historii jsou jen e-maily správců. Rozhodnutí o veřejném/soukromém repozitáři zůstává na Milanovi (viz tabulka nálezů).

---

## 2026-11-16 (odpoledne) — Bezpečnost: jednorázový přihlašovací odkaz a kratší přihlášení (S-04, zbytek)

Větev `bezpecnost-magic-link-session` (Pull request ke schválení Milanem). Rezervace.
- Přihlašovací odkaz z e-mailu jde použít **jen jednou**. Kliknutí na odkaz nejdřív ukáže stránku s tlačítkem „Přihlásit se“, teprve tlačítko přihlásí (poštovní skenery, které odkaz jen otevřou, ho tak nespálí). Použité odkazy se evidují v nové tabulce `used_login_tokens` (vznikne sama).
- Přihlášení platí **30 dní** místo 90. Starší přihlášení (vydaná na 90 dní) přestanou platit 30 dní od vydání, tj. někteří uživatelé se budou muset po nasazení znovu přihlásit.
- Odkazy poslané před nasazením (bez id) fungují dál do svého vypršení (15 min, uvítací e-mail 7 dní), pak už jen jednorázové.
- Texty stránky „Přihlášení do rezervací“ a „Odkaz už byl použit“ jsou návrh ke schválení.

---

## 2026-11-16 (odpoledne) — Bezpečnost hlavního webu: S-05 a S-10 (web, Forpsi)

- **S-05:** nový soubor `/www/.user.ini` (cookie relace PHPSESSID má HttpOnly, Secure a SameSite=Lax). Ověřeno živě: skript v prohlížeči už cookie nevidí.
- **S-10:** `/www/admin.php` nahrán novou verzí a vznikl `/www/data/admin_recovery_emails.php` (adresa `rezervace@ateliernapobrezi.cz`). Návod k obnově hesla se už nezobrazuje veřejně, posílá se e-mailem (max. 3 za hodinu). Odpověď formuláře je stejná pro správnou i cizí adresu (ověřeno). Původní admin.php je v záloze `C:\Users\milan\forpsi-ftp-backups\20261116-143006\www\admin.php`. Doručení e-mailu přes `mail()` čeká na ověření (schránka rezervace@ včetně spamu).
- Poznámka: lockout přihlášení je společný pro všechny (kdokoli může správce na 5 min zamknout). Nápad: omezit podle IP.

---

## 2026-11-16 (odpoledne) — Bezpečnost: opravy středních nálezů z auditu (S-01 až S-04, S-06, S-07)

Větev `bezpecnost-stredni-nalezy` (Pull request ke schválení Milanem). Tabulka nálezů: https://claude.ai/artifact/5Fk5YcSbFJXsrZf5jiWMte, rozbor v `claude/pentest-2026-11-16.md`.
- **S-01:** člen už nemůže u své rezervace měnit kategorii, kapacitu ani cenu (ignoruje se, mění jen admin).
- **S-02:** přihlášení (`/api/auth/request-link`) odpovídá vždy stejně (ok), neprozradí, jestli e-mail v systému je; omezení 10 požadavků na IP / 10 min a 3 odkazy na e-mail / 10 min. Text po odeslání na přihlašovací stránce změněn (návrh ke schválení).
- **S-03:** platba kurzu max. 8 pokusů na IP za 30 min (blokování míst).
- **S-04:** `getSession` ověřuje účet a roli v databázi při každém požadavku, smazaný člen nebo admin přestane fungovat hned. Magic link zůstává použitelný opakovaně do 15 min (jednorázový zatím ne).
- **S-06:** bezpečnostní hlavičky (nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy, CSP jen s frame-ancestors, base-uri, object-src). Plná CSP se zdroji skriptů zatím ne (Stripe, Google Analytics).
- **S-07:** nový obecný limit (`lib/rateLimit.ts`, tabulka `rate_hits`) na přihlášky, poptávky, firemní poptávky, žádosti o členství, objednávky poukazů, ověření a uplatnění poukazů a kontakt u poukazu; délky polí u přihlášky.
Pozor: appka po nasazení vytvoří novou tabulku `rate_hits` (sama při prvním dotazu). Kde: rezervace. Ověřeno: kontrola typů (tsc) prošla; plný build lokálně nejde (stahuje písma z Google), ověří Vercel náhled.

---

## 2026-11-16 (dopoledne 2) — Náhledy při sdílení odkazů (og:image s logem)

Každá stránka (Úvod, Kurzy, oba detaily kurzů, Pronájem, Firemní akce, O ateliéru, Kontakt, Dárkové poukazy) má vlastní obrázek 1200×630 s logem ve složce `/images/og/<stránka>.jpg` a vlastní titulek a popisek při sdílení. Značky generuje nový `inc/og-tags.php` (mapa stránka → titulek a popisek, texty napevno, návrh ke schválení), do stránek vložen include před `favicon-tags.php`; úvodní stránka má obrázek přepsaný. Výměna obrázku = přepsat soubor se stejným názvem. Poučení: Facebook si náhled drží v paměti, u už sdílených odkazů je potřeba v Sharing Debuggeru dát „Scrape again“. Kde: web. Ověřeno živě (každá stránka má jednu značku og:image a obrázek se načítá).

## 2026-11-16 (dopoledne) — Tlačítka „Koupit kurz jako dárek“ a světlé záhlaví Dárkových poukazů

Tlačítko (text editovatelný, klíč `cta_koupit_darek`) vede na `rezervace…/poukazy` (u kurzů s `?kurz=hlava|relief`). Je na stránce Kurzy (záhlaví, obě karty) a na detailech kurzů (záhlaví, sekce Termíny, nový pruh „Hledáte dárek?“ – texty `gift_strip_title`, `gift_strip_text`, návrh ke schválení). Dárkové poukazy: fotka přes celé světlé záhlaví jako ostatní stránky (třída `hero-photo-poukazy`). Soubory: kurzy.php, kurz-relief.php, kurz-modelovani-hlavy.php, darkove-poukazy.php, styles.css. Kde: web. Ověřeno živě (obsah a vzhled Dárkových poukazů).

## 2026-11-16 (odpoledne 2) — Slevové kódy: text na kupónu a tisk hned po vytvoření

Při vytvoření dávky jde vyplnit „Text na kupónu“ (např. „Pro účastníky Vánočního coworkshopu“, max. 60 znaků); vytiskne se pod nadpisem slevy místo „na kurz v Ateliéru na pobřeží“. Název dávky zůstává interní a netiskne se. Po vytvoření se v přehledu objeví zelený pruh s tlačítkem „Vytisknout kupóny (PDF)“ jen pro právě vytvořené kódy. Nový sloupec `promo_codes.print_text`. Kde: rezervace. Ověřeno vykreslením PDF a kontrolou typů.

---

## 2026-11-16 (poledne) — PDF poukazu: jméno obdarovaného a pevné mezery

Na poukazu je „Pro: Anička Sojková“ (jméno tak, jak ho kupující zadal, bez skloňování). Nový `lib/typography.ts` vkládá pevné mezery (jednopísmenné předložky, „pro/až/do/od/za“ před číslem, číslo + slovo, data), takže se řádky nezalamují jako „pro / 1 osobu“. Použito v PDF poukazu; e-maily zatím ne (nízká priorita). Kde: rezervace. Ověřeno vykreslením PDF.

---

## 2026-11-16 (odpoledne) — Slevové kódy: přehlednější administrace, oprava ceny v košíku

Modál „Slevové kódy“ má dvě záložky: Přehled kódů (výchozí) a Vytvořit kódy. V přehledu jsou filtry Volné / Použité / Zrušené (zrušené jsou skryté, kódy se nemažou kvůli dohledatelnosti), dávka a tisk. Na stránce kurzů se pevná cena z kódu nově počítá za osobu (dřív košík ukazoval cenu jedné osoby u více míst) a zobrazí se upozornění, když je míst víc, než kód dovoluje. Kde: rezervace. Ověřeno lokálně (Playwright).

---

## 2026-11-16 — Slevové promo kódy (rezervace, platby, admin) + PDF poukazu

Nový systém jednorázových slevových kódů `SLEVA-XXXX-XXXX` (tabulky `promo_codes`, `promo_attempts`). Kód: procenta z ceny kurzu nebo pevná cena kurzu ZA OSOBU; platí pro kurz, poukaz nebo oboje; volitelně jen na jeden termín; max. míst na kód (výchozí 1); platnost do zadaného data. Sleva se týká jen ceny kurzu (ne odlitků), nesčítá se s množstevní slevou (platí výhodnější) a nespojí se s dárkovým poukazem. Cena se vždy počítá na serveru; kód se při platbě na 35 min zarezervuje, spotřebuje se až webhookem po zaplacení. Při opakovaném pokusu téhož zákazníka se jeho stará platební stránka ve Stripe ukončí; převzetí propadlé rezervace je možné jen po ověření stavu platby ve Stripe. Hádání kódů brzdí limit na IP (IPv6 po /64). Administrace: „Slevové kódy“ (vytvoření dávky, seznam, zrušení, kdo kód použil, tisk kupónů 4× A4). Při druhé platbě téhož kódu přijde správcům e-mail.

Bezpečnost (nezávislá kontrola): `AUTH_SECRET` je na serveru povinný (bez něj se přihlášení nespustí, dřív existoval veřejný záložní klíč); změny v administraci kontrolují Origin a typ obsahu; `?sleva=` se z adresy po načtení maže.

PDF poukazu: karta „Kurz pro 1 osobu“ je nově „Kurz Modelování hlavy pro 1 osobu“ (název kurzu).

Kde: rezervace. Testováno lokálně: 64 kontrol API, průchod v prohlížeči (Playwright). Neověřeno: skutečná platba a e-maily (nutný test kódem za 30 Kč na ostrém webu).

---

## 2026-11-15 (noc) — DESIGN.md: sekce Tištěné materiály (dokumentace)

Do `DESIGN.md` přibyla sekce 10 „Tištěné materiály“: obecná pravidla pro tisk a PDF (A4, okraj 8 mm, písma, barvy, karty, motivy se neořezávají, žádná tečka za adresou, vymyšlený podpis), popis schváleného dárkového poukazu a postup pro novou tiskovinu. Zapsáno přímo do main (jen dokumentace), odkazuje na `dokumentace/poukaz-pdf.md`, která přibude po sloučení PR č. 75.

## 2026-11-15 (noc) — Dárkový poukaz jako PDF v příloze e-mailu (rezervace) — NÁVRH, čeká na sloučení

Po zaplacení poukazu se vytvoří PDF (A4, 2 strany) a pošle se kupujícímu jako příloha e-mailu `voucher_buyer`. Vzhled schválil Milan 15. 11. (viz `dokumentace/poukaz-pdf.md`).

- Nové soubory: `lib/voucherPdf.ts` (kreslení PDF přes `pdfkit`, QR přes `qrcode`), `lib/voucherMotifs.ts` (vlnité vrstevnice a hlava), `lib/voucher-assets/` (písma Comfortaa a Work Sans, logo, podpis). Nový odkaz `GET /api/vouchers/pdf?t=TOKEN` (kupující, tajný token z e-mailu) a `?id=` (admin).
- `lib/email.ts`: `send()` umí přílohy. `sendVoucherEmail` PDF vytvoří v `try/catch`. Při chybě e-mail odejde bez přílohy a s tlačítkem „Stáhnout poukaz (PDF)“. Odkaz ke stažení je v e-mailu vždy.
- Admin, Dárkové poukazy: nová tlačítka „Stáhnout PDF“ a „Poslat znovu“ (`POST /api/vouchers/:id`).
- Objednávka `/poukazy`: pole obdarovaného je teď „Jméno obdarovaného ve 4. pádu“ (vytiskne se jako „Pro Annu Novákovou“) a při prázdném poli se zobrazí jen dotaz „Opravdu nechcete vyplnit jméno obdarovaného?“. Bez jména se na poukaz řádek „Pro“ nedá. Limit jména zvýšen ze 100 na 200 znaků.
- `next.config.mjs`: `serverExternalPackages: ["pdfkit"]` a `outputFileTracingIncludes` pro soubory v `lib/voucher-assets`.
- Pozor: jméno v poli je teď ve 4. pádu, takže ho vidí v tomto tvaru i admin (přehled poukazů, přihláška na pevný termín).

---

## 2026-11-14 (večer) — Světlé záhlaví s fotkou přes celou šířku: Kurzy, Pronájem, Firemní akce (web)

Fotka v záhlaví už není vedle textu (`hero-photo-frame`), ale přes celou šířku jako na Kontaktu, ve světlé variantě `hero hero-photo hero-photo-light` (`styles.css`, blok na konci). Vlevo plná barva pozadí `#f2f2f0` pod šedým textem, překryv je 97 % neprůhledný do 52 % šířky, pak se vytrácí (60 % v 68 %, 12 % v 86 %), fotka je vidět vpravo (`object-position: 70% 40%`). Text zůstává šedý/černý, nikoli bílý. Mobil: fotka 190 px nahoře, text pod ní. Bez fotky se stránka chová jako dřív; v administraci je pod záhlavím políčko pro nahrání (klíče `hero_kurzy_image`, `hero_pronajem_image`, `hero_firemni_image`). Kontakt a O ateliéru zůstávají tmavé varianty (`hero-photo`). Ověřeno: lokálně všechny tři stránky desktop i mobil, živě stránky 200 bez PHP chyb, třída světlého záhlaví na všech třech, vzhled Kurzů zkontrolován očima. Pronájem a Firemní akce vizuálně živě neprohlédnuty. Zálohy `forpsi-ftp-backups\20261114-1719*`, zdroj `CLAUDOVO\hero-svetle`.


**Doladění 17:22 (nasazeno):** fotka zabírá pravých 64 % šířky (víc výšky záběru, u Kurzů je dívka v zástěře vidět s celou hlavou, `object-position: 50% 12%`), je sytější (`filter: saturate(1.2) contrast(1.08) brightness(.98)`) a překryv vpravo skoro mizí (97 % do 50 %, 40 % v 57 %, 0 od 70 %). Pronájem: vidět celý záběr včetně loga. Firemní akce mají navíc modifikátor `hero-photo-group` (fotka 54 %, překryv se stahuje už od 46 %, kratší řádky perexu `34ch`), aby byl vidět celý tým (6 lidí). Všechny tři stránky ověřeny živě: správné třídy, filtr aplikovaný, bez horizontálního posunu na 390 px, vizuálně zkontrolovány v 1568 px. Mobil jen měřením (výška fotky 190 px), očima ne. Zálohy `forpsi-ftp-backups\20261114-172248` a `…172251`, zdroje `CLAUDOVO\hero-svetle\new`, `new2`, `new3`.

**Doladění 17:29 (nasazeno, `…\hero-svetle\new4`):** na telefonu na šířku (~800 px) se menu lámalo do dvou řádků a perex zasahoval do fotky. Hamburger menu nastupuje už od 960 px (dřív 760 px). Světlé záhlaví: nad 960 px je sloupec s textem užší podle šířky okna (`max-width: min(540px, 44vw)`, perex `40ch`; Firemní akce `min(400px, 40vw)`), do 960 px je fotka nahoře (výška `clamp(190px, 32vw, 300px)`) a text pod ní. Levý okraj fotky se na počítači plynule vytrácí (maska). Ověřeno živě měřením na 390, 820, 1000 a 1400 px pro Kurzy, Pronájem a Firemní akce: text končí vlevo od fotky (39–46 % šířky, fotka začíná od 35–45 %), do 960 px je fotka nad textem, hamburger, žádný horizontální posun. Zálohy `…172911`. Očima na telefonu na šířku neověřeno.
---

## 2026-11-14 (odpoledne) — O ateliéru: fotka v záhlaví a nový Příběh + Making of; oprava mobilního menu a obrázků; slider referencí na detailech kurzů (web)

- **O ateliéru, záhlaví:** fotka přes celou šířku jako na Kontaktu (`hero-photo`, klíč `oat_hero_image`, nahrává se inline v administraci pod záhlavím). Bez fotky vypadá stránka jako dřív. Odkazy Petr/Milan v perexu jsou na fotce bílé (`.hero-photo p.lead a`).
- **O ateliéru, Příběh + Making of:** text vlevo/fotka vedle přes celou výšku textu (`.story-photo`, klíč `people_group_photo`, zaoblení a stín); bez fotky se text vycentruje (`.story-grid-single`). Making of má malý štítek, velký nadpis `oat_makingof_heading` (h2), perex a video ve zaobleném rámu (`.story-video-frame`). Nový klíč `oat_makingof_eyebrow`. Bílé pozadí sekce zůstává.
- **Mobilní menu:** rozbalené menu mělo pevnou výšku 320 px a ořezávalo „Kontakt“ → `max-height: calc(100dvh - 90px)` + scroll. Křížek se teď ukazuje i bez nového `script.js` (`.nav-wrap:has(.nav-links.open)`). **Příčina „menu se nezavírá klepnutím mimo“:** telefon měl v paměti starý `script.js`, protože odkaz nebyl verzovaný. Všechny stránky teď načítají `script.js?v=<filemtime>` (index, kurzy, pronajem, firemni-akce, o-atelieru, kontakt, reference, obchod, oba detaily kurzů; 404, dárkové poukazy, OP a GDPR ho měly už dřív). **Pravidlo: každý nový odkaz na `script.js` psát s `?v=filemtime`.**
- **Obrázky v administraci:** po prvním nahrání obrázku se stránka sama obnoví (`inc/content.php`), takže se hned ukáže tlačítko „Odebrat obrázek“ a hero fotka se vykreslí správně.
- **Detaily kurzů:** reference jako slider stejně jako na `/kurzy` (`.reviews-slider`, šipky, odkaz „Všechny reference“).
- Ověřeno živě: 11 stránek 200 bez PHP chyb, všechny s verzovaným skriptem; detail kurzu se sliderem (4 reference); menu v okně 390 px: všech 6 položek viditelných, křížek (aria-expanded), zavření klepnutím mimo. Neověřeno: vzhled O ateliéru s reálnou fotkou v Příběhu (zatím provizorní), chování na skutečném telefonu po obnovení stránky.
- Zálohy: `forpsi-ftp-backups\20261114-1646*` až `…1657*`; zdroje `CLAUDOVO\o-atelieru-foto`, `obrazek-reload`, `menu-oprava`, `slider-detail`.

---

## 2026-11-14 — Kurzy: karty s ilustracemi a dvěma tlačítky; sekce o betonovém odlitku (web)

`/kurzy`, karty „Vyberte si kurz“: nahoře ilustrace (inline SVG v `.course-illu`, profil hlavy a reliéfní destička s listem), dole primární tlačítko **Objednat** (`https://rezervace.ateliernapobrezi.cz/kurzy?kurz=hlava|relief`, předvýběr řeší PR #74) a textový odkaz **Zobrazit detail a termíny**. Texty tlačítek `kurzy_cta_objednat`, `kurzy_cta_detail` (inline editace). `kurz-modelovani-hlavy.php` a `kurz-relief.php`: nová sekce „Chcete si dílo odnést i v betonu?“ s cenou odlitku (hlava 3 900, reliéf 3 100 Kč vč. DPH; klíče `kurz_hlavy_odlitek_cena`, `kurz_relief_odlitek_cena`) a čtyřmi kroky (forma ze silikonu, odlití, vytvrdnutí, začištění a retuše); klíče `kurz_odlitek_*`, všechny upravitelné inline. **Ceny na webu jsou psané ručně; zdrojem pravdy je `lib/cenik.ts`, při změně ceny upravit obojí.** Texty jsou návrh ke schválení (Milan je doladí). CSS na konci `styles.css`. Ověřeno živě: ilustrace i tlačítka se vykreslují (barvy podle tokenů), mobil 390 px bez horizontálního posunu, karty stejně vysoké a tlačítka zarovnaná, ceny odlitků správně na obou detailech, PHP bez chyb. Neověřeno: inline editace nových polí (nejsem přihlášen), předvýběr kurzu přes „Objednat“ (není vypsaný žádný termín). Zálohy: `CLAUDOVO\karty-kurzu\orig`.

---

## 2026-11-14 — Rezervace: `/kurzy?kurz=hlava` předvybere kurz (návrh, větev `kurzy-predvyber-kurzu`)

Odkaz z marketingového webu `/kurzy?kurz=<klíč typu kurzu>` (`hlava`, `relief` z `lib/cenik.ts`) po načtení termínů zapne filtr „podle kurzu“ na první termín daného typu. Bez shody (typ nemá vypsaný termín) se ukážou všechny kurzy. `?termin=<id>` a `?poukaz=KÓD` mají přednost a chovají se jako dřív. Změna je v `app/kurzy/page.tsx` (jeden `useEffect`, jeden stav). Ověřeno: `tsc --noEmit` bez chyb; živě se ověří po sloučení.

---

## 2026-11-14 — Marketingový web: „Přihlásit se →“ vede na konkrétní termín (web)

V `kurz-modelovani-hlavy.php` a `kurz-relief.php` odkaz „Přihlásit se →“ u vypsaného termínu míří na `https://rezervace.ateliernapobrezi.cz/kurzy?termin=<id>` (id z `/api/courses`; bez id zůstává `/kurzy`). Aplikace `?termin=` umí od dřív. Ověřeno: lokálně s ukázkovými termíny (správné id, mezera zakódovaná, bez id fallback); živě stránky vrací 200 bez chyb, ale žádný termín teď není vypsaný, takže se zobrazuje jen záložní odkaz. Živě ověřit po vypsání prvního termínu. Ceny odlitků (hlava 3 900, reliéf 3 100 Kč) odpovídají `lib/cenik.ts`; na marketingovém webu se neuvádějí. Zálohy: `CLAUDOVO\prihlasit-odkazy\orig`.

---

## 2026-11-14 — Inline editace seznamů a referencí (web)

Položky seznamů (JSON v jednom klíči) se dřív daly měnit jen v administraci. Nová funkce `t_item()` v `inc/content.php` obalí text položky do `.t-edit` s atributy `data-lkey/lidx/lfield`; lišta „Upravit texty“ při uložení složí celý seznam a pošle ho přes `/save-text`. Mimo administraci se vypisuje stejný text jako dřív. Režimy: prostý text, `markup` (odkazy `[text](cíl)` a **tučné**), `'html'` (odpovědi FAQ, v úpravách se ukáže zdrojové HTML). Seznamy v `render_edit_toolbar()`: `firemni_quickfacts`, `firemni_activities`, `pronajem_amenities`, `pronajem_audience`, `kontakt_cesta_cards`, `pronajem_faq`, `firemni_faq`, `kurzy_faq`. Nová `t_plain()` pro reference (`testimonialN_name/_text/_course`, upravitelné všude, kde se karta zobrazuje) a životopis lektora `person_petr_bio` (nově se vykreslí i **tučné** a odkazy; dřív se hvězdičky zobrazovaly doslova). Soubory: `inc/content.php`, `firemni-akce.php`, `pronajem.php`, `kontakt.php`, `kurzy.php`. Záměrně neřešeno: Obchodní podmínky a Ochrana osobních údajů (upravuje Milan v kódu). Ověřeno: lokálně Playwright (editace, uložení, ikony vybavení zachovány, veřejný výstup beze změny); živě: stránky vrací 200 bez PHP chyb, na Firemních akcích i v administraci uložení bez změny nechá seznamy stejné. Zálohy: `CLAUDOVO\inline-seznamy\orig*` a `forpsi-ftp-backups\20261114-1620*`.

---

## 2026-11-13 — Kurzy: nové pořadí sekcí a slider s referencemi; mobilní menu se zavírá klepnutím mimo (web)

- `/kurzy`: sekce „Vyberte si kurz“ je nyní nad „Co vás čeká“ (střídání pozadí upraveno). Nová sekce se sliderem referencí (4 reference, šipky + swipe, odkaz „Všechny reference“) před bannerem. Nové texty `kurzy_reference_heading` a `kurzy_reference_link` jsou návrh ke schválení. Soubory: `kurzy.php`, `styles.css`.
- Mobilní menu (`script.js`): zavře se klepnutím kamkoliv mimo menu (klepnutí nespustí odkaz pod ním), klávesou Esc i klepnutím na položku. Po otevření se hamburger změní na křížek (×), mění se i popisek pro čtečky (Otevřít/Zavřít menu).
- Nahráno přes webové FTP (net2ftp), protože FTP plugin byl nedostupný. Ověřeno živě: pořadí sekcí, 4 slidy, funkčnost menu na 390 px. Pozn.: `script.js` nemá verzi v URL, vracející se návštěvníci mohou nový skript dostat se zpožděním.

---

## 2026-11-13 — O ateliéru: tlačítko „Napsat nám“ vede na Kontakt (web)

Tlačítko v banneru „Chcete se potkat?“ na `/o-atelieru` (`banner_lide_button`) vedlo na `/kurzy`. Cíl `banner_lide_button_target` přepnut na `kontakt` (přes `/save-text` s přihlášeným adminem). Ověřeno živě: veřejné HTML teď má `Napsat nám -> kontakt`, ostatní tlačítka na Domů, Pronájem a Kurzy beze změny. **Poučení:** uložení celého formuláře „Uložit seznamy a cíle“ v `admin.php` hosting odmítl (HTTP 403, pravděpodobně kvůli velikosti odesílaných dat). Jedno pole spolehlivě uloží `POST /save-text` s JSON `{"klíč":"hodnota"}`; pro změnu cíle tlačítka stačí klíč `<název>_target` s hodnotou z `internal_link_targets()`. Ověřit, jestli 403 u velkého formuláře není trvalý problém (úkol).

---

## 2026-11-13 — Next.js 16.4.6, menu na mobilu, úklid (celý systém, PR #72 a #73 sloučeny a nasazeny)
- **Horní menu na mobilu (PR #72):** na úzkém displeji se logo stlačilo a odkazy Rezervace / Kurzy / Přihlásit se k němu lepily a překrývaly. Hlavička se nově zalamuje: logo má pevnou velikost, menu přeskočí pod něj. Na šířce od cca 500 px beze změny. Ověřeno testem v prohlížeči (šířky 320, 360, 390, 768 px) a lokálně i v samotné aplikaci. Na živém webu čeká na pohled Milana na telefonu.
- **Next.js 15.5.29 → 16.4.6 (PR #73, nahradil Dependabot PR #71):** uzavřel poslední 3 nálezy v postcssu vnořeném uvnitř Next, `npm audit`: 0 zranitelností. `app/favicon.ico` bylo třeba přegenerovat (obrázky uvnitř nově RGBA; Turbopack v Next 16 původní soubor odmítl a build padal). `tsconfig.json` a `next-env.d.ts` upravil automaticky Next 16. React zůstává 18.3.1 (Next 16 hlásí, že jeho podpora skončí v Next 17).
- **Ověřeno:** lokálně (Next 16, testovací Postgres): tsc, build, naše testy plateb (webhook, pád mezi platbou a přihláškou, dvojklik na storno, selhání Stripe, firma kartou 400, souběh na poslední místa, SQL injection), stránky bez chyb v konzoli. Vercel náhled PR #73 prošel, produkční nasazení READY (commit 5c7ef9a), runtime chyby za první hodinu žádné. **Neověřeno:** skutečná platba a vratka ve Stripe na Next 16 (doporučena jedna zkušební platba za 15 Kč).
- **Úklid (Milan odsouhlasil 2026-11-13):** smazáno 9 starých náhledových větví v Neonu (zůstala jen `main`), limit 10 větví tím nebrání novým náhledům. Smazán log odeslaných e-mailů v administraci (`email_log`, 32 testovacích záznamů z 12. 11.), takže od ostrého provozu se tam uvidí jen skutečné e-maily.
- **Zabezpečení GitHubu (Milan):** Dependabot alerts, malware alerts a security updates, CodeQL (default) a Push protection (viz `claude/zabezpeceni.md`).

## 2026-11-12 — „Včetně občerstvení“ v názvu položky na dokladu ze Stripe (platby, PR #70 sloučeno a ověřeno živě)
- Název položky při platbě kurzu i dárkového poukazu ve Stripe nově končí „…, včetně občerstvení“ (např. „Modelování hlavy — 15. 11. 2026, 1 místo, včetně občerstvení“). Zobrazí se na platební stránce, v potvrzení o platbě a v exportu ze Stripe. Důvod: občerstvení je součástí ceny kurzu a doklad to má jasně říkat (opatření pro účetní uznání nákupu občerstvení a odpočet DPH; není to záruka, potvrdit s účetní Hanou).
- Stránka Kurzy v aplikaci a e-maily po zaplacení už „V ceně: … občerstvení“ uváděly. Marketingový web (`kurz-modelovani-hlavy.php`, `kurz-relief.php`) věta mít nemusí (rozhodnutí Milana 2026-11-12: stačí na potvrzeních, účtenkách a fakturách).
- **Ověřeno živě (2026-11-12 večer):** Stripe Checkout (živý režim) u zkušební platby 15 Kč ukazuje „TEST – prosím nekupovat — 15. 11. 2026, 1 místo, včetně občerstvení“. Potvrzení o platbě ze Stripe i e-mail z aplikace dorazily, Support email na potvrzení je `rezervace@ateliernapobrezi.cz`. Poukaz ostře zatím nezkoušen.
- **Stripe nastavení (Milan, 2026-11-12):** e-maily o vratkách vypnuty (Stripe je posílal napůl anglicky; zákazník dostane český `signup_cancelled`), „Successful payments“ zůstává zapnuté. Ostré storno s plnou vratkou 2× po 15 Kč: Stripe 1 vratka na každou platbu, e-mail o stornu po jednom. Viz `claude/stripe-emaily-rozhodnuti-2026-11-12.md`.

## 2026-11-12 — Platba kurzu: místa se rezervují dřív, než se ověří kapacita (rezervace, platby, návrh k sloučení)
- Dřív se kapacita kontrolovala a teprve potom se zakládala rezervace míst, takže dva zákazníci, kteří kliknuli ve stejný okamžik na poslední místa, mohli oba dojít k platbě (přeprodání termínu). Nově se místa nejdřív zarezervují v databázi (dočasné ID `pending_…`), pak se kapacita ověří znovu včetně vlastní rezervace a až potom se vytvoří platba ve Stripe; dočasné ID se přepíše na skutečné ID session. Při souběhu radši neprojde žádný ze dvou (409 „není dost volných míst“), nikdy neprojdou oba. Když se platba nepodaří založit, rezervace se smaže.
- Dřívější nedokončený pokus téhož zákazníka (stejný e-mail) se dál ukončuje automaticky, takže dvě otevřená platební okna téhož zákazníka se neplatí dvakrát.
- Otestováno lokálně (Next 15, testovací Postgres): dva souběžné požadavky na poslední místa → 409/409, nikdy oba k platbě; po selhání Stripe nezůstane viset rezervace; 4 z 6 obsazeno + žádost o 3 → 409, o 2 → projde. Skutečná platba ve Stripe zbývá ověřit ručně po nasazení.

## 2026-11-12 — Povýšení na Next.js 15.5.29 (celý systém, návrh k sloučení)
- Next.js 14.2.35 → 15.5.29 (poslední opravená větev 15.5). Tím odpadají všechny známé zranitelnosti Next.js z `npm audit` (kritické i vysoké). Zbývá jen postcss vnořený uvnitř Next (nástroj používaný při sestavování, ne za běhu webu), jeho oprava přijde až s Next 16.
- Úprava kódu podle změn v Next 15: `params` v obsluze cest (`app/api/**/[id]|[key]/route.ts`, 15 míst) a `searchParams` na stránce `/clenstvi` jsou nově asynchronní. Funkce se nezměnila, jen se parametry načítají přes `await`.
- Otestováno lokálně (Next 15 + testovací Postgres, ostrá data se nedotkla): webhook se špatným podpisem je odmítnut; stejná zaplacená událost doručená 2× = jedna přihláška, jedna platba; „pád“ mezi platbou a přihláškou se dodělá; dvojklik na storno = jedno projde, druhé ne; selhání Stripe při vratce vrátí přihlášku i částku zpět; firma kartou neprojde (400), poptávka firmy vytvoří e-maily adminovi i zákazníkovi; pokus o SQL injection nic nerozbil; bez přihlášení storno nejde. Prohlížeč (Playwright, mobil i počítač): soukromá osoba vidí „Objednat a zaplatit“, firma „Odeslat poptávku“ s upozorněním, bez chyb v konzoli.
- Nezkoušeno lokálně (potřebuje ostrý Stripe): skutečné vrácení peněz a skutečná platba kartou. Zbývá ruční ověření po nasazení.

## 2026-11-12 — Bezpečnostní záplaty knihoven (celý systém, návrh k sloučení)
- Next.js 14.2.5 → 14.2.35 (poslední vydání řady 14), jose 6.2.3 → 6.2.17, resend 6.17.2 → 6.38.0, postcss → 8.5.x (přímá závislost), `npm audit fix` pro vedlejší nástroje (browserslist, nanoid, source-map-js aj.).
- `next.config.mjs`: `images.unoptimized: true`. Web nepoužívá optimalizaci obrázků (jediný obrázek je logo ve /public), vypnutím se zavírá koncový bod `/_next/image`, kolem kterého je několik kritických zranitelností Next.js.
- Zbývající nález `npm audit`: samotný Next.js řady 14 (opravy vycházejí už jen pro 15.5.28+). Většina nálezů se týká vlastního hostování, Server Actions, middleware nebo optimalizace obrázků, což web nepoužívá a běží na Vercelu. Úplné vyřešení = povýšení na Next 15.5.x jako samostatný krok (větší zásah, vyžaduje test všech stránek). Ověřeno: `tsc` bez chyb, `next build` projde (fonty z Google v sandboxu nelze stáhnout, build ověřen s dočasně vypnutými fonty; skutečný build ověří Vercel).

## 2026-11-12 — Platby: ochrana proti dvojí vratce a pád webhooku (rezervace, platby, návrh k sloučení)
- **Vratka při stornu přihlášky:** storno se nejdřív atomicky „zamkne“ v databázi (dvojklik nebo dvě okna už neprojdou obě), částka vratky se rezervuje v databázi (součet vratek nikdy nepřekročí zaplaceno) a do Stripe se posílá `Idempotency-Key` (`cancel-<id přihlášky>-<částka>`), takže Stripe stejnou vratku nikdy nevrátí dvakrát. Když Stripe vratku odmítne, stav přihlášky i rezervace částky se vrátí zpět. Opravný doklad se zakládá až po úspěšné vratce (jen u firem).
- **Webhook zaplaceného kurzu:** platba se zapisuje idempotentně a o vzniku přihlášky rozhoduje až samotné vložení přihlášky (ID přihlášky je odvozené z ID platby, vložení `ON CONFLICT DO NOTHING`). Když server spadne mezi platbou a přihláškou, Stripe událost zopakuje a přihláška se dodělá (dřív by se opakování přeskočilo a zákazník by zaplatil bez místa). E-maily a podklady k dokladu odejdou jen při skutečném vložení, tedy jednou.
- Ověřeno: `tsc` bez chyb, nové SQL ověřeno na dočasné tabulce v Neonu (druhé vložení nic neudělá, druhé zrušení nic neudělá, první zrušení vrátí původní stav). Zbývá živý test po sloučení: dvojklik na storno s vratkou a opakovaná událost ve Stripe. Nezměněno: dva paralelní platební okna u téhož zákazníka (možná varianta B, zatím neřešeno).

## 2026-11-12 — Členství: e-mail po zrušení předplatného (rezervace, e-maily, návrh k sloučení)
- Když člen zruší předplatné (portál Stripe), dostane hned e-mail „Tvoje členství v Klubu na pobřeží skončí <datum>“: členství platí do konce zaplaceného období, další platba se nestrhne, zrušení jde vzít zpět ve správě předplatného a po skončení stačí znovu požádat o členství. Šablona je upravitelná v adminu (klíč `membership_cancelled`, tykání, text je návrh ke schválení). Posílá se jen jednou při prvním zaznamenaném zrušení (opakované události Stripe ho nezduplikují; pokud člen zrušení vezme zpět a zruší znovu, dostane e-mail znovu).

## 2026-11-12 — Firmy: poptávka místo platby kartou (rezervace, platby, e-maily, návrh k sloučení)
- Když zákazník v objednávce kurzu nebo dárkového poukazu zaškrtne „Nakupuji na firmu (faktura na IČO)“, tlačítko se změní na „Odeslat poptávku“ a místo Stripe odejde poptávka (nová cesta `/api/firm-inquiry`): adminům e-mail s rekapitulací (co, termín, počet osob, orientační cena, údaje firmy, kontakt; Reply-To je e-mail zákazníka, odpověď jde rovnou jemu) a zákazníkovi potvrzení z nové upravitelné šablony „Děkujeme za poptávku (firma, zákazník)“ (klíč `firm_inquiry_customer`, vykání, slib odpovědi do tří pracovních dní, většinou týž den). Místo ani poukaz se nerezervují a nezakládá se platba. Milan odpoví, vystaví fakturu v Caflou a místo si u firmy hlídá ručně (u kurzu pro firmu může vypsat termín a nastavit „obsazeno“).
- Platební cesty (`/api/signups/checkout`, `/api/vouchers/checkout`) firmu nově odmítnou (pojistka na serveru). Soukromé osoby beze změny.
- Platební e-mail členství (`membership_payment`): doplněna věta „Při platbě prosím použij stejný e-mail, který jsi uvedl v žádosti“ (člen při platbě ve Stripe zadal jiný e-mail, účet se pak založil pod ním; pozor: pokud je šablona upravená v adminu, výchozí text se nepřepíše a větu je třeba doplnit ručně v Šablonách).
- Stripe (nastavení, dělá Milan): potvrzení o platbě zůstává, vypnout přílohy PDF faktur (Settings → Billing → Invoice), vypnout e-mailování finalizovaných faktur (Settings → Billing → Subscriptions and emails) a v zákaznickém portálu vypnout „Invoice history“. Faktura u členství ve Stripe vznikne vždy, jen se neposílá ani nestahuje. Návrh ke schválení.

## 2026-11-12 — „Doklad k vystavení“ jen pro firmy (rezervace, platby, návrh k sloučení)
- Fronta „Doklad k vystavení“ v administraci a upozornění se nově zakládají **jen u plateb firem** (vyplněný název firmy, IČO nebo DIČ). Platby soukromých osob (kurzy, poukazy, měsíční členství) se do fronty nezapisují (stav `none`), protože stačí potvrzení ze Stripe. Vratka u soukromé osoby už nevytváří úkol „vystavit opravný doklad“, u firmy ano. E-mail „Doklad k vystavení“ byl už dřív jen pro firmy (PR #50), nově používá stejné společné pravidlo. Členství: člen je soukromá osoba, do fronty se tedy nedostane; pokud by členství chtěla firma, fakturuje se ručně. Starší testovací platby soukromých osob byly ve frontě označeny jako „mimo frontu“ (data, ne kód). Návrh ke schválení.

## 2026-11-12 — Režim poukazu: řádek „Změna termínu“ místo storna (rezervace, návrh k sloučení)
- V režimu poukazu je u termínu místo skrytého řádku o zrušení řádek „Změna termínu: napište nám, rádi najdeme jiný termín“ (text je upravitelný v adminu u textů, klíč `kurzy.fact.cancelVoucher`). Nic neslibuje, jen říká, co dělat, když termín nevyhovuje (UX: obdarovaný nezůstane bez informace). Pravidlo pro vrácení poukazu při zrušení termínu čeká na rozhodnutí Milana. Návrh ke schválení.

## 2026-11-12 — Režim poukazu: skrytá cena a řádek o zrušení (rezervace, návrh k sloučení)
- Když obdarovaný uplatňuje poukaz (odkaz s kódem), na kartě termínu se už nezobrazuje cena „/os.“ (dárek nesmí prozradit cenu) ani řádek „Zrušení: 7 a více dní předem vrátíme 100 %…“ (týká se plateb, ne poukazů). Pravidlo pro zrušení termínu uplatněného poukazu čeká na rozhodnutí Milana. Běžný nákup kurzu beze změny.

## 2026-11-12 — Členství: připomínka poslat novému členovi SMS s kódy ke schránce (rezervace, e-maily, návrh k sloučení)
- Když novému členovi odejde uvítací e-mail s přístupem (po první platbě členství nebo po přidání člena zdarma), dostane admin e-mail „Pošlete SMS s kódy ke schránce: <jméno>“ s jménem, e-mailem a telefonem (z žádosti o členství, pokud ho člen vyplnil). Text je v šablonách v adminu (klíč `membership_sms_admin`). Kódy ke schránce se nikdy neukládají do kódu ani do e-mailů, SMS posílá Milan ručně (nápad Milana 2026-11-12). Automatická SMS zatím není (vyžaduje SMS bránu).

## 2026-11-12 — Admin: odkaz „Ceník“ k úpravě cen (rezervace, návrh k sloučení)
- V horní liště administrace (vedle Účty a E-maily) je odkaz „Ceník“, který otevře soubor s cenami kurzů a odlitků na GitHubu rovnou v režimu úprav (`lib/cenik.ts`). Po uložení a sloučení se cena nasadí sama (Milan 2026-11-12). Plná úprava cen přímo v administraci (bez GitHubu) je nabídnutá jako další krok (varianta B).

## 2026-11-12 — Admin: širší pracovní plocha na velkých monitorech (rezervace, návrh k sloučení)
- Na velkých monitorech (od 1536 px šířky) je administrace široká až 1760 px místo dosavadních 1280 px, aby se méně zkracovaly a schovávaly texty (nápad Milana 2026-11-12). Na menších obrazovkách beze změny, web pro zákazníky se nemění.

## 2026-11-12 — Admin: upozornění na nové žádosti o členství (rezervace, návrh k sloučení)
- Na hlavní stránce administrace je žlutý box „Žádosti o členství v klubu“ se jmény žadatelů a tlačítkem „Otevřít a schválit“, u tlačítka „Účty“ je počet čekajících žádostí. Dosud byla žádost vidět jen uvnitř okna Účty (nález z testu 2026-11-12, žádost test9). Počet se obnoví po zavření okna Účty.

## 2026-11-12 — Ceník kurzů v samostatném souboru s návodem (rezervace, návrh k sloučení)
- Ceny kurzů a odlitků jsou v souboru `lib/cenik.ts` s českým návodem nahoře (jak změnit cenu a jak přidat nový kurz). Funkce se nemění, jen se ceník přesunul z `lib/pricing.ts`, aby ho šlo editovat bez hledání (Milan 2026-11-12: chce zkusit editaci sám přes GitHub a pak ceny vrátit).
- Cena kurzu z ceníku platí i pro starší termíny; změna ceny se projeví po nasazení, zaplacené objednávky se nemění.

## 2026-11-12 — Nové ceny odlitků (rezervace, platby, návrh k sloučení)
- Betonový odlitek vč. DPH: hlava 3 490 Kč (dříve 3 900 Kč), relief 2 990 Kč (dříve 3 100 Kč), rozhodnutí Milana 2026-11-12. Změna v centrálním ceníku (`lib/pricing.ts`), platí pro kurzy i poukazy. Už zaplacené poukazy a přihlášky se nemění (cena odlitku je u nich uložená v době nákupu).
- Pozor: marketingový web musí mít stejné ceny odlitků (ověřit stránky kurzů).

## 2026-11-12 — Centrální ceník kurzů: cena u termínu se už nezadává (rezervace, platby, návrh k sloučení)
- Cena kurzu za osobu typu hlava (8 270 Kč) a relief (6 470 Kč) se bere z jednoho místa v kódu (`VOUCHER_COURSES` v `lib/pricing.ts`), stejného, ze kterého se počítají poukazy a odlitky. Platí pro stránku /kurzy, platbu i admin. V adminu je pole „Cena“ u těchto kurzů jen zobrazené a zamčené; cena uložená u termínu se pro ně nepoužívá. Důvod: nepůjde omylem zadat jinou cenu, než je na marketingovém webu (nápad Milana 2026-11-12).
- Jednorázové kurzy mimo web (typ „jiný“) dál mají cenu zadanou u termínu. Starší termíny bez uloženého typu se rozpoznají podle názvu (hlava, reliéf), takže dostanou cenu z ceníku také.
- Slevu pro jednotlivce řešíte individuálně nebo kupónem (kupóny zatím nejsou, viz úkoly).
- Změna ceny = úprava jednoho řádku v `lib/pricing.ts` (přes větev a PR). Příště: veřejná adresa s ceníkem, aby marketingový web načítal ceny odtud (viz úkoly).

## 2026-11-12 — Členství: e-maily v editovatelných šablonách (rezervace, e-maily, návrh k sloučení)
- E-maily klubu jsou v adminu mezi šablonami: „Vaše žádost o členství je schválená“ (člen, odkaz na platbu; klíč `membership_payment`), „Vítejte v Klubu na pobřeží 🎉“ (po první platbě; `membership_access`) a „Nová žádost o členství“ (admin; `membership_request`). Texty zůstaly beze změny, jen se dají upravovat bez programátora (Milan 2026-11-12: musí jít hned opravit chyby, které uvidí).
- V kódu zůstává přihlašovací odkaz (magic link) a uvítání nového správce, protože jsou bezpečnostně citlivé.

## 2026-11-12 — E-mail s poukazem: věta o předání obdarovanému (rezervace, e-maily, návrh k sloučení)
- Ve výchozím textu šablony `voucher_buyer` je nová věta: „Obdarovanému stačí předat jen kód poukazu. Pozor: pokud mu přepošlete celý tento e-mail, dozví se i cenu poukazu.“ (původní věta radila přeposlat celý e-mail, což by prozradilo cenu; připomínka Milana 2026-11-11). Text návrh ke schválení, graficky pěkný poukaz bez ceny se řeší později.
- Pokud už byla šablona v adminu upravena, platí uložený text; změnu pak provést ručně v adminu.

## 2026-11-11 — E-mail „Doklad k vystavení“ jen u firem (rezervace, e-maily, návrh k sloučení)
- Adminům už nechodí e-mail „Doklad k vystavení“ za platbu soukromé osoby (kurz, poukaz, členství), protože jí se daňový doklad nevystavuje a stačí potvrzení ze Stripe. Chodí jen u firmy (název firmy, IČO nebo DIČ). Platba zůstává zapsaná ve frontě dokladů v adminu, aby šlo řešit vratky a přehled pro účetní.

## 2026-11-11 — Objednávka: soukromá osoba už nikdy nezadává adresu (rezervace, návrh k sloučení)
- U kurzů i poukazů zmizel text „U objednávky nad 10 000 Kč potřebujeme pro daňový doklad vaši adresu“ a s ním pole pro adresu soukromé osoby (na screenshotu Milana vypadalo, že patří pod „Nakupuji na firmu“). Server adresu u soukromé osoby také nevyžaduje.
- Důvod: soukromé osobě (nepodnikateli) se daňový doklad nevystavuje, stačí potvrzení o platbě ze Stripe (zákon o DPH ukládá doklad osobám povinným k dani a právnickým osobám; spotřebiteli jen doklad o koupi na žádost). Pravidlo ještě potvrdí účetní Hana.
- Zaškrtávátko se jmenuje „Nakupuji na firmu (faktura na IČO)“; po zaškrtnutí se ukáže IČO, DIČ, firma a adresa jako dřív. Text návrh ke schválení.
## 2026-11-11 — E-maily: poukaz pro kupujícího a storno přihlášky v šablonách (rezervace, e-maily, návrh k sloučení)
- E-mail „Váš dárkový poukaz <kód> 🎉“ (kupující po zaplacení) a „Storno přihlášky na kurz“ jsou v adminu mezi šablonami (klíče `voucher_buyer`, `signup_cancelled`), takže jde každé slovo upravit bez programátora. Dynamické části (shrnutí poukazu, tlačítko/termín/kontakt, věta o vratě) se skládají v kódu a do šablony se vkládají značkami `{{summaryBlock}}`, `{{redeemBlock}}`, `{{refundBlock}}` apod.
- Z e-mailu s poukazem zmizela věta o samostatném daňovém dokladu (v rozporu s účetním pravidlem, Milan: doklad ani vracení v e-mailech zákazníkům nezmiňovat). Opravena chyba „Penize“ a vykání s velkým V (Vám, Vaše) ve stornu. Návrh textu ke schválení.
- Zůstává v kódu: přihlašovací odkaz a uvítací e-mail (bezpečnost), e-maily pro adminy, členství, kontaktní formulář.

## 2026-11-11 — Poukaz: nová hláška u použitého kódu a e-mail o uplatnění v šablonách (rezervace, e-maily, návrh k sloučení)
- U už uplatněného poukazu na /kurzy je červená hláška: „Tenhle poukaz už někdo využil. Nejste si toho vědomi? Napište nám na rezervace@ateliernapobrezi.cz a společně to zkusíme vyřešit.“ (text Milana 2026-11-11, návrh ke schválení). Platí na stránce i na serveru při uplatnění.
- E-mail o uplatnění poukazu obdarovanému je v adminu mezi šablonami (klíč `voucher_redeemed`), předmět „Potvrzeno: <kurz>, <datum>, uplatněn poukaz 🎉“, s tlačítkem „Přidat do kalendáře“ (jako e-mail po platbě kurzu). E-mail pro admina o uplatnění zůstává v kódu. Poukazy a kalendář sdílejí pomocnou funkci `calendarUrlFor`.

## 2026-11-11 — Poukazy: výběr kurzu jako výběrové pole (rezervace, návrh k sloučení)
- Na /poukazy je kurz (hlava, reliéf) v rozbalovacím poli jako Termín, ne jako přepínače (nápad Milana při testu 2026-11-11). Důvod: nové typy kurzů se do seznamu přidají bez zahlcení stránky. Chování, ceny a předvyplnění z odkazu `?kurz=` se nemění.

## 2026-11-11 — Podpis v e-mailech: doplněna adresa a telefon (e-maily, návrh k sloučení)
- Podpis všech e-mailů z rezervací: „Ateliér na pobřeží“, „Na pobřeží 67, Kolín“, telefon +420 724 241 721 a www.ateliernapobrezi.cz (Milan 2026-11-11). Navazuje na PR #44.

## 2026-11-11 — Podpis v e-mailech: Ateliér na pobřeží a www.ateliernapobrezi.cz (e-maily, návrh k sloučení)
- Patička všech e-mailů z rezervací dřív ukazovala technickou adresu „rezervace.ateliernapobrezi.cz“. Teď je tam podpis „Ateliér na pobřeží“ a pod ním odkaz na hlavní web www.ateliernapobrezi.cz. Platí pro všechny e-maily (zákazník i admin). Text je návrh ke schválení. Případné doplnění podpisu o adresu nebo telefon je na Milanovi.

## 2026-11-11 — Spojený e-mail po platbě kurzu v šablonách + konfeta v předmětu (e-maily, návrh k sloučení)
- E-mail „Potvrzeno: <kurz>, <datum>, zaplaceno <částka> 🎉“ je teď v adminu mezi šablonami (klíč `course_paid`), předmět i text jdou upravit. Tlačítko kalendáře, částka, datum a čas se dosazují automaticky. Věta „Objednáním kurzu souhlasíte s obchodními podmínkami“ pod podpisem zůstává v kódu (není v šabloně), aby se nedala omylem smazat.
- Názvy šablon kurzových e-mailů v přehledu odpovídají předmětům, s upřesněním v závorce, komu a kdy chodí (např. „Změna termínu kurzu (účastník)“, „Zrušení termínu kurzu (účastník)“, „Nová přihláška na kurz (admin)“). Samotné předměty a texty ostatních šablon se nemění. Zápis „Milan 2026-11-11, varianta A“: ostatní šablony projdeme po testovacím kole (varianta B).

## 2026-11-11 — Správa: tlačítka „Smazat kurz“ a „Změnit kurz“ (admin, návrh k sloučení)
- V detailu kurzu v adminu se tlačítka a nadpisy jmenují „Smazat kurz“ a „Změnit kurz“ (u ostatních rezervací „Smazat rezervaci“ a „Změnit rezervaci“), potvrzení „Opravdu smazat kurz …?“ a „Potvrdit smazání kurzu“. Nápad Milana při testu 2026-11-11. Texty jsou návrh ke schválení.

## 2026-11-11 — Fronta dokladů: plně vrácená platba bez dokladu (admin, návrh k sloučení)
- Když je platba vrácená celá a doklad nebyl vystaven, fronta „Doklady k vystavení“ píše „vráceno celé, doklad nevystavovat“ a nabízí tlačítko „Uzavřít bez dokladu“ (po potvrzení položku uzavře a do čísla dokladu zapíše „nevystaveno, vráceno celé“). Při částečné vratce a nevystaveném dokladu píše „vráceno X Kč: doklad vystavte jen na zbytek“. U už vystaveného dokladu zůstává „vratka: vystavit opravný doklad“. Postupy pro různé situace s vratkami a dobropisy: `claude/dobropisy-postup-2026-11-11.md` (návrh, čeká na účetní).

## 2026-11-11 — Rychlejší načtení termínů na /kurzy (rezervace, návrh k sloučení)
- `/api/courses` se ukládá do sdílené cache Vercelu na 60 s (`s-maxage=60`, po vypršení se starší odpověď ještě až 5 minut ukáže a na pozadí se obnoví). Příčina pomalého prvního načtení byl studený start serveru a databáze (první volání 4–7 s, další 0,33 s). Vedlejší účinek: počet volných míst a nově vypsaný termín se mohou zobrazit se zpožděním do ~minuty; kapacitu server před platbou stále ověřuje znovu (`app/api/signups/checkout`). Marketingový web má vlastní cache (`inc/courses_cache.php`, 5 minut). Varianta A schválena Milanem 2026-11-11.

## 2026-11-11 — Tlačítko „Objednat a zaplatit“ (rezervace, návrh k sloučení)
- Tlačítko platby na /kurzy a /poukazy se jmenuje „Objednat a zaplatit 8 270 Kč“ místo „Zaplatit …“ (nápad Milana po testu: pod tlačítkem je souhlas s podmínkami, tedy jde o objednávku). Text na /kurzy jde upravit v adminu (`kurzy.pay.button`; má-li admin vlastní přepsání, změní se až po jeho úpravě). Text je návrh ke schválení, formulaci s povinností platby je dobré ověřit s právníkem nebo účetní.

## 2026-11-11 — Souhlas s obchodními podmínkami u tlačítka Zaplatit (rezervace, návrh k sloučení)
- Pod tlačítkem „Zaplatit“ na /kurzy a /poukazy je věta „Objednáním souhlasíte s obchodními podmínkami“ s odkazem na https://ateliernapobrezi.cz/obchodni-podminky (nová stránka, otevírá se v novém okně). Bez zaškrtávacího políčka, aby nepřibyl krok. Text na /kurzy jde upravit v adminu (klíče `kurzy.terms.*`). Důvod: storno pravidla jsou už jen v podmínkách, ne v e-mailu. Text je návrh ke schválení.

## 2026-11-11 — E-mail po zaplacení kurzu: jeden přehledný e-mail a potvrzení od Stripe (rezervace/e-maily, návrh k sloučení)
- Po zaplacení kurzu dostane zákazník **jeden** e-mail „Potvrzeno: <kurz>, <datum>, zaplaceno <částka>“ (kdy, kde, zaplaceno, v ceně, tlačítko Přidat do kalendáře, věta o Stripe a firmě, informace před kurzem). Dřív chodily dva (potvrzení místa + „Doklad k vaší platbě“). Text schválil Milan 2026-11-11. Bez zmínky o dokladu a vracení peněz (to patří do obchodních podmínek); pod podpisem odkaz „Objednáním kurzu souhlasíte s obchodními podmínkami“.
- Stripe Checkout teď dostává `receipt_email`, aby zákazníkovi poslal potvrzení o platbě (platí i pro poukazy). V testovacím režimu Stripe potvrzení neposílá, ověření až v ostrém režimu.
- Odstraněn starý e-mail `doklad_note`. Zbývá: e-mail poukazu stále slibuje fakturu (`DOKLAD_NOTE`), admin e-mail „Doklad k vystavení“ má větu „Vystavte daňový doklad“ i u soukromých osob do 10 000 Kč.

## 2026-11-11 — Kurzy: po platbě už nechodí e-mail „Doklad k vaší platbě“ (platby, e-maily)

Podle Milana a účetní se po zaplacení kurzu o faktuře nemluví; do účetnictví jde platba z dávkové sestavy Stripe. Zákazník dostává jen potvrzení přihlášky z aplikace (a potvrzení ze Stripe, pokud je ve Stripe zapnuté). Odstraněn e-mail `doklad_note` (`sendDokladNoteEmail`) a jeho volání ve webhooku. Admin dál dostává „Doklad k vystavení“ do fronty. E-mail s poukazem má pořád větu o dokladu (čeká na rozhodnutí). Soubory `lib/email.ts`, `app/api/stripe/webhook/route.ts`.

## 2026-11-11 — Kurzy: přehledné termíny, odkaz z marketingu a rychlejší načtení (rezervace, návrh k sloučení)

Důvod: stránka /kurzy nebyla intuitivní (kroky „Vyberte kurz → Koupit → Pro koho?“ před termínem, po kliknutí na „Pro jednotlivce“ nebyla vidět změna, načítání ~5 s bez zpětné vazby, odkaz z marketingového webu nepředvybral termín). Rešerše a zdroje: `claude/ux-kurzy-resers-2026-11-11.md` (NN/g, Baymard). Co se mění: (1) termíny jsou vidět hned, krok „Vyberte kurz / Koupit / Pro koho?“ je pryč; filtr podle kurzu se ukáže jen při více tématech; (2) `/kurzy?termin=<id>` rovnou otevře přihlášku na daný termín, u zaniklého nebo plného termínu se ukáže hláška; (3) každý termín ukazuje délku, místo, co je v ceně a podmínky zrušení (texty převzaté z webu a obchodních podmínek, upravitelné v `lib/uiTexts.ts`, návrh ke schválení); (4) při načítání se ukáže kostra karet; (5) `/api/courses` se ptá databáze na obsazenost jedním dotazem a čte rezervace a firemní příznaky současně (názvy polí beze změny, marketingový web se tím nerozbije). Soubory `app/kurzy/page.tsx`, `lib/uiTexts.ts`, `app/api/courses/route.ts`, `lib/signups.ts`. Nahrazuje PR č. 34. Po nasazení upravit odkazy „Přihlásit se →“ na marketingovém webu (`kurz-modelovani-hlavy.php`, `kurz-relief.php`) na `/kurzy?termin=<id>`.
## 2026-11-11 — Členství: texty bez slibu faktury (rezervace)

Podle účetní stačí soukromým osobám potvrzení o platbě ze Stripe a záznam v měsíčních sestavách; faktura z Caflou jde firmám. Upraveny dva texty (návrh ke schválení): e-mail 1 už neslibuje „potvrzení a fakturu“, ale potvrzení a větu „Pokud potřebuješ daňový doklad, napiš Milanovi“; stránka po zaplacení `/clenstvi?platba=ok` o faktuře nemluví vůbec (jen potvrzení o platbě). Soubory `lib/email.ts`, `app/clenstvi/page.tsx`. Fronta „Doklad k vystavení“ zatím beze změny.

## 2026-11-11 — Doklad k vystavení: odkaz na fakturu po kliknutí na „Vystaveno“ (platby, rezervace)

Po kliknutí na „Vystaveno“ se zobrazí jedno okno: „Číslo faktury nebo odkaz na ni v Caflou (nepovinné)“. Co začíná `https://`, se uloží jako odkaz (nový sloupec `payments.invoice_url`), jinak jako číslo faktury. V seznamu „Naposledy vystavené“ je u položky odkaz „Otevřít fakturu“. Server uloží jen adresy `http(s)`, žádné `javascript:`. Soubory `lib/invoices.ts`, `lib/db.ts`, `app/api/admin/doklady/[id]/route.ts`, `app/admin/page.tsx`. Pracovní pravidlo od Milana: časy se uvádějí v pražském čase (SEČ/SELČ), ne v UTC.

## 2026-11-11 — Členství: předmět e-mailu 2 s konfeti (e-maily, text)

Předmět e-mailu 2 (po první platbě) je nově „Vítejte v Klubu na pobřeží 🎉“ (přání Milana). Soubor `lib/email.ts`. Ověřeno při testu: e-mail 2 odešel právě jednou po první platbě, tlačítko „Zaber si flek“ přihlásí člena rovnou do rezervací.

## 2026-11-11 — Členství: oprava, e-mail 2 po první platbě nechodil (platby, e-maily)

Při testu neodešel e-mail 2 po zaplacení. Příčina: Stripe poslal událost „faktura zaplacena“ (`invoice.paid`) dřív než „platba dokončena“ (`checkout.session.completed`), takže člen ještě neměl uložené číslo zákazníka ve Stripe, nebyl nalezen a e-mail se přeskočil. Oprava: uvítání po platbě zkouší obě události a pošle se právě jednou (značka `membership_welcome_sent_at`). Soubor `lib/membership.ts`. Poučení: události Stripe chodí v libovolném pořadí, nic se nesmí spoléhat na pořadí.

## 2026-11-11 — Členství: žádost „Chci do klubu“, schválení jedním klikem, dva e-maily, potvrzení v administraci (rezervace, e-maily, databáze)

Varianta B onboardingu (větev `clenstvi-zadost`, PR čeká na Milana):
- **Žádost:** na `/clenstvi` (bez platebního odkazu) je formulář „Chci do klubu“ (jméno, e-mail, telefon a vzkaz nepovinné, souhlas se zpracováním údajů, past na roboty, omezení počtu žádostí). Ukládá se do nové tabulky `membership_requests` a adminům odejde e-mail „Nová žádost o členství“.
- **Schválení:** v administraci Účty je nahoře seznam žádostí. „Schválit a poslat platbu“ jedním klikem založí účet člena a pošle **e-mail 1** (text Milana o platbě kartou, tlačítko Zaplatit členství, odkaz platí 30 dní). „Zamítnout“ žádost uzavře. Dvojklik ani druhý admin nevytvoří duplicitu.
- **E-mail 2** (vítejte v Klubu, jak se dostat dovnitř, kódy pošle Milan v SMS, tlačítko „Zaber si flek“ níž, obrácené barvy) se pošle **jen jednou po první zaplacené platbě** (webhook `invoice.paid`, jednorázová značka `users.membership_welcome_sent_at`). Člen zdarma ho dostane rovnou po přidání. Tlačítko přihlásí odkazem platným 7 dní (běžný přihlašovací odkaz platí 15 minut).
- **Potvrzení v administraci:** po schválení i po ručním přidání člena se ukáže zpráva „Nový člen je v klubu a dostal potvrzení“, ale jen když e-mail opravdu odešel (`send()` nově vrací pravda/nepravda). Když ne, ukáže se chyba.
- Na `/clenstvi` se pojmenování sjednotilo: **Klub na pobřeží** = členství a platforma pro setkávání, **Ateliér na pobřeží** = prostor, kde se to odehrává (úvodní věty před platbou, po platbě i u formuláře).
- Texty jsou **návrh ke schválení**. Poznámky: kódy ke schránce s klíči nejsou nikde v kódu ani v e-mailu. Cena 302,50 Kč je na `/clenstvi` natvrdo, stejně jako dřív.

## 2026-11-11 — Rezervace: ikonka postavy u přihlášeného (rezervace, vzhled)

V horní liště rezervací je před jménem přihlášeného nově malá ikonka postavy. Zbytek (jméno a role) zůstal. Soubor `app/admin/page.tsx`.

## 2026-11-11 — Doklad k vystavení: tlačítko „Vystavit fakturu“ do Caflou (rezervace, vzhled)

Ve frontě „Doklad k vystavení“ je vedle „Vystaveno“ nové tlačítko **Vystavit fakturu** (otevře https://app.caflou.cz/login v nové záložce). „Vystaveno“ je nově černé místo zeleného. Výchozí adresa Caflou v e-mailu „Doklad k vystavení“ je stejná (platí, jen když není nastavená proměnná `CAFLOU_URL`; ta ve Vercelu přebíjí). Soubory `app/admin/page.tsx`, `lib/email.ts`.

## 2026-11-11 — Stránka po zaplacení členství: text o faktuře (rezervace, text)

Na stránce „Děkujeme, členství je zaplacené“ první odrážka nově zní „Faktura ti přijde e-mailem teď stejně jako každý další měsíc.“ (návrh od Milana; fakturu členům vystavuje Milan ručně v Caflou, ne Stripe). Soubor `app/clenstvi/page.tsx`.

## 2026-11-11 — Stránka /clenstvi: nová cena a text o potvrzení (rezervace, text)

Na úvodní stránce členství byla pevně napsaná stará cena 249 Kč a věta „Stripe pošle fakturu e-mailem“. Opraveno na **302,50 Kč měsíčně vč. DPH** (250 Kč + 21 %) a „Stripe pošle potvrzení e-mailem“ (faktury členům vystavuje Milan ručně v Caflou). Cena je zatím natvrdo v `app/clenstvi/page.tsx`; skutečná částka se strhává podle ceny ve Stripe (`STRIPE_MEMBERSHIP_PRICE_ID`), obě místa musí sedět. Návrh do příště: brát cenu na stránce přímo ze Stripe.

---

## 2026-11-11 — Členství: podklad k ruční faktuře po každé platbě (rezervace, větev + PR)

**Proč:** Členství se platí automaticky přes Stripe, ale faktury vystavuje Milan ručně v Caflou (jednotky měsíčně, zatím nejvýš 2 členové). Dosud se při platbě členství jen změnil stav, takže by na fakturu nikdo nemyslel.

**Co se změnilo:**
- `lib/membership.ts`: při `invoice.paid` (včetně první platby) se z faktury Stripe založí položka ve frontě „Doklad k vystavení“ a odejde e-mail na `INVOICE_EMAILS` (výchozí Milan). Nulové faktury se přeskočí. Duplicitní doručení události duplicitu nevytvoří (id položky = ID faktury Stripe). Chyba při ukládání nesmí shodit webhook.
- `lib/invoices.ts`, `lib/db.ts`: nový druh „clenstvi“, nový sloupec `payments.amount_hal` (částka v haléřích, protože 302,50 Kč se do celých korun nevejde), metoda `invoiceStore.recordMembership`.
- `lib/email.ts`: e-mail „Doklad k vystavení“ má tlačítko „Otevřít frontu dokladů“ (u všech druhů dokladů) a u členství i poznámku „měsíční platba členství“.
- `app/admin/page.tsx`: popisek fronty zmiňuje členství, částky s haléři se zobrazí správně.

**Rozhodnutí Milana (2026-11-11):** varianta B (e-mail s podklady při každé platbě); cena členství 250 Kč bez DPH = **302,50 Kč vč. DPH 21 %** (základ 250,00 + DPH 52,50); Stripe posílá členům potvrzení o platbě (ne faktury), členové tak mají pod kontrolou platby a rušení v portálu.

**Co musí udělat Milan:** ve Stripe založit cenu 302,50 Kč / měsíc (vč. DPH, sazba 21 %) a nastavit její ID do `STRIPE_MEMBERSHIP_PRICE_ID`; ve Stripe vypnout posílání faktur zákazníkům a zapnout potvrzení o platbě. Rozpor v dokumentaci: `ukoly.md` uvádí cenu 249 Kč; platí novější rozhodnutí (302,50 Kč).

---

## 2026-11-06 — Formulář Firemní akce přes kontaktní cestu, odstavce v referencích, překlep (web)

**Proč:** Revize PHP stránek po opravě odstavců na O ateliéru ukázala, že poptávkový formulář na `/firemni-akce` pořád používá `mailto:`. Stejný problém jako dřív `/kontakt`: Chrome hlásí nezabezpečené odeslání a zpráva nikam neodejde, takže poptávky firem na vánoční workshopy se mohly ztrácet. Vedlejší nálezy: delší reference (více odstavců) se vykreslovaly jako jeden souvislý blok a v obou stránkách kurzů byl překlep „vypsáné“.

**Co se změnilo (jen web, rezervační systém beze změny):**
- `firemni-akce.php`: formulář se odesílá JavaScriptem (`fetch`) na `https://rezervace.ateliernapobrezi.cz/api/contact-message`, stejně jako `kontakt.php`. Koncový bod bere jen `{name, email, message, honeypot}`, proto web složí z polí (firma, telefon, počet lidí, aktivita, občerstvení, termín, poznámka) text zprávy, který začíná řádkem „Poptávka firemní akce“. Skryté pole (honeypot), potvrzení a chybová hláška přímo na stránce, věta o zpracování údajů s odkazem na ochranu osobních údajů. Limity polí v `maxlength` drží celou zprávu pod 3000 znaky (poznámka 1500). Pozor: víc než 2 odkazy v poznámce endpoint tiše zahodí jako spam.
- `inc/content.php` (`render_testimonial_card()`): text reference prochází přes `nl2br(e(...), false)`, takže se zachovají odstavce (Maki, Milan K.). Týká se stránek Reference a obou detailů kurzů.
- `kurz-modelovani-hlavy.php`, `kurz-relief.php`: „vypsáné“ → „vypsané“.

**Ověřeno živě:** všechny čtyři stránky bez chyb PHP a bez chyb v konzoli; reference mají `<br>` v obou víceodstavcových textech; formulář má správnou adresu, skryté pole a čtyři zaškrtávací políčka; zkušební poptávka z webu → zelené potvrzení, formulář se vyprázdnil, e-mail dorazil na admina (odesílatel `rezervace@`, předmět „Zpráva z webu od …“, v těle celá poptávka). Neověřeno: vzhled na mobilu, tlačítko Odpovědět v e-mailu. Zálohy původních souborů: `~/forpsi-ftp-backups/20261106-0904*`.

**Poučení:**
- Velké soubory na hostingu (`inc/content.php` má 73 kB) se upravují takto: `ftp_download` do složky „Claudovo pískoviště“ na Milanově počítači, přesná náhrada textu s kontrolou počtu výskytů (python), kontrola rozdílu proti originálu, `ftp_upload` zpět. Celé soubory se nepřepisují z paměti.
- Každý text s odstavci z administrace se vykresluje buď přes `t()` (řeší odstavce sám), nebo přes `nl2br(e(...))`, nebo děličem `\R\s*\R`. Holé `e()` odstavce zruší. Formulář v prohlížeči ukládá konce řádků jako `\r\n`.

---

## 2026-11-03 — Ověřeno: firemní akce jsou skryté na veřejných Kurzech (dokumentace)

Kontrola bez změny kódu: v databázi mají "Předvánoční coworkshop" (26. 11.) i "Comp-any" (3. 12.) příznak firemní akce. Kód je skrývá v `GET /api/courses` a odmítá v přihlášce, platbě kartou i u poukazů. V `dokumentace/ukoly.md` odškrtnut úkol č. 5. Živý pohled na `/kurzy` očima zbývá.

## 2026-11-03 — O ateliéru: bio a výstavy jdou upravit přímo na stránce, správné dělení odstavců (web)

**Proč:** Milan na stránce `/o-atelieru` neviděl, jak upravit texty profilů (bio Petra a Milana, seznam výstav). Pole existovala jen v administraci (Seznamy → O ateliéru), na stránce šla přes „Upravit texty“ měnit jen jména a role. Při kontrole se ukázal i druhý problém: bio je v `content.json` uložené s Windows konci řádků (`\r\n\r\n`), ale šablona dělila odstavce podle `\n\n`, takže se Petrovo bio i příběh „Jak ateliér vznikl“ zobrazovaly jako jeden odstavec.

**Co se změnilo (`o-atelieru.php`):**
- Nová pomocná funkce `oat_paras()` dělí text na odstavce podle prázdného řádku (`\R\s*\R`), funguje s `\n` i `\r\n`. Použita pro příběh ateliéru, bio Petra a bio Milana.
- **Přihlášený admin** vidí `person_petr_bio`, `person_petr_exhibitions` a `person_milan_bio` zabalené do `t()`, takže se upravují inline (Upravit texty, Enter = nový odstavec). U výstav je pro admina krátká poznámka, že každá výstava patří na nový řádek.
- **Návštěvník** vidí stejné odstavce a odrážky jako dřív, jen správně rozdělené.
- Klíče a administrace beze změny (`person_*` v `content.json`, pole v `admin.php` sekce O ateliéru).

**Ověřeno:** živý web jako anonymní návštěvník bez chyb PHP, bio Petra rozdělené do odstavců, příběh do tří odstavců, výstavy a Milanova karta beze změny. **Neověřeno:** samotná inline úprava po přihlášení (vyžaduje Milanovo heslo). Záloha původního souboru: `~/forpsi-ftp-backups/20261102-121756`.

**Poučení:** u každého textu s odstavci, který se edituje v adminu, dělit odstavce přes `\R\s*\R`, ne přes `explode("\n\n")` (formulář v prohlížeči ukládá `\r\n`). Stejný vzor `explode("\n\n", …)` může být i na dalších stránkách (např. lektor na stránkách kurzů) — zkontrolovat.

---

## 2026-11-02 — Kontaktní formulář posílá zprávy přes rezervační systém (rezervace + web, nasazeno) — návrh ke schválení

**Proč:** formulář na `/kontakt` byl `mailto:`. Chrome hlásil „Informace, které se chystáte odeslat, nejsou zabezpečené“ a zpráva nikam neodešla (jen se otevřel e-mailový program). Zprávy odeslané formulářem od spuštění webu tedy pravděpodobně nedorazily.

**Co je hotové v tomto PR (rezervace):**
- Nový koncový bod `POST /api/contact-message` (`app/api/contact-message/route.ts`). Tělo: `{ name, email, message, honeypot? }`. Odpovědi: 201 `{ok:true}`, 400 chyba ve vyplnění (česká hláška), 403 cizí původ, 429 moc zpráv, 500 uložení selhalo.
- Web je na jiné doméně, proto CORS jen pro `https://ateliernapobrezi.cz`, `https://www.ateliernapobrezi.cz` a `https://rezervace.ateliernapobrezi.cz`.
- Zpráva se **nejdřív uloží** do nové tabulky `contact_messages` (vytvoří se sama při prvním použití, `ensureSchema()`), teprve potom se pošle e-mail. Když e-mail selže, zpráva zůstane v databázi a chyba je v `email_log`.
- E-mail (typ `contact_message`) jde na `CONTACT_EMAILS` (nepovinná proměnná, čárkou oddělené adresy), jinak na `ADMIN_EMAILS`. Má **Reply-To** na odesílatele, takže odpověď jde rovnou jemu. Text od návštěvníka se ošetřuje proti vložení HTML (`lib/html.ts`).
- Ochrana proti spamu: skryté pole (honeypot), víc než 2 odkazy ve zprávě = tiše zahozeno, omezení na 5 zpráv za hodinu z jedné IP, 3 z jednoho e-mailu a 60 celkem. IP se neukládá, jen nevratný otisk.
- Kontrola: `tsc` bez chyb; zkouška ověření vstupu, spamu a ošetření HTML; zkouška koncového bodu (OPTIONS 204 s CORS, cizí původ 403, honeypot 201, prázdné jméno 400). `next build` v cloudu neprošel jen proto, že nemá přístup ke Google Fonts (nesouvisí se změnou). Odeslání skutečného e-mailu a zápis do databáze se zkouší až po nasazení.

**Web (nasazeno 2026-11-02 večer):** `kontakt.php` místo `mailto:` posílá formulář JavaScriptem (`fetch`) na `https://rezervace.ateliernapobrezi.cz/api/contact-message`. Hláška o odeslání je přímo na stránce (zelená / červená), skryté pole `honeypot`, pod tlačítkem věta o zpracování údajů s odkazem na `ochrana-osobnich-udaju`. Záloha původního souboru: `~/forpsi-ftp-backups/20261102-230215`. Ověřeno živě: koncový bod z webu (400 při prázdném jménu, 201 při platné zprávě), zkušební zprávy dorazily e-mailem na admina, formulář na stránce ukázal potvrzení a vyprázdnil se. Odeslání trvá několik sekund. Neověřeno: tlačítko Odpovědět v e-mailu a vzhled na mobilu.

---

## 2026-11-02 — Kontakt: fotka v záhlaví, karty s obrázky, přidávání a odebírání boxů (web)

Stránka `/kontakt` je přeskládaná. **Záhlaví:** fotka průčelí Kolinea přes celou šířku (`kontakt_hero_image`, 2000×543 px, 66 kB, oříznutá tak, aby byl vidět nápis), tmavý námořnický přechod zdola a bílý H1 a úvod vlevo dole (kontrast přes 9 : 1). Na mobilu (pod 760 px) je fotka nahoře (190 px) a text pod ní na tmavém podkladu. Třída `.hero-photo` se zapne jen tehdy, když fotka existuje; admin ji vymění tlačítkem „Nahradit obrázek“. **Kontakt:** formulář vlevo, kontaktní údaje vpravo, mapa z tohoto sloupce pryč (sloupce jsou vyrovnanější). **Jak se k nám dostat:** tři stejné karty s obrázkem 16 : 9, zaoblenými rohy (14 px) a nadpisem — mapa „Kde nás najdete“, „Cesta od nádraží“, „Vchod z ulice Na Pobřeží“ (třída `.route-card`, obrázky `kontakt_map_image`, `kontakt_route_image`, `kontakt_entrance_image`). Pod nimi tři textové boxy (Vlakem / Autem / V okolí) ze seznamu `kontakt_cesta_cards` (JSON: štítek, nadpis, text s odkazy `[text](cíl)`), v nich jsou původní texty z webu (Milan je přepíše sám); v administraci Seznamy → Kontakt se dají přidávat i odebírat (pořadí jen smazáním a přidáním znovu). Čtyři karty „Z Prahy / Pardubic / Kutné Hory / Poděbrad“ jsou sloučené do jednoho boxu; původní texty obsahují „5 minut“ vícekrát, což Milan při přepisování sjednotí. Texty z náčrtu (`kontakt_form_heading` = „Napište nám“, `kontakt_info_heading` = „Volejte nebo se stavte“, `contact_hours`) uloženy do `content.json`, v úvodu opraven překlep. Nové klíče `kontakt_cesta_map_title` a `kontakt_cesta_map_text` a nový seznam mají výchozí hodnoty v kódu; popisek cesty od nádraží používá původní klíče `kontakt_cesta_pesky_*`, vchod `kontakt_cesta_qf3_*`. Soubory: `kontakt.php`, `inc/content.php`, `admin.php`, `styles.css`, `data/content.json`, `images/uploads/kontakt_hero_image.jpg`. Ověřeno živě (desktop, šířka 390 px, anonymní pohled, administrace). Staré klíče `kontakt_cesta_qf1_*`, `qf2_*`, `praha/pardubice/kh/podebrady_*`, `auto_*`, `okoli_*` už nic nečte (v `content.json` zůstávají).

---

## 2026-10-30 — Poděkování po přihlášce, kód poukazu v rámečku, tlačítko „Chci tento termín“ (rezervace)

- **Stránka `/dekujeme?termin=ID`** (nová): po uplatnění poukazu a po zaplacení kurzu kartou (`successUrl` ve `POST /api/signups/checkout`) se zákazník přesměruje na poděkování „Děkujeme, těšíme se na vás!“ s termínem, adresou, tlačítky **Přidat do kalendáře** (Google Kalendář a soubor .ics pro Apple/Outlook, vzniká v prohlížeči) a kontakty (WhatsApp, telefon, e-mail). Telefon vychází z `contact_phone` webu (+420 724 241 721); **WhatsApp je zatím na stejné číslo, ověřit**. Texty jsou návrh; stránku lze později přesunout na hlavní web.
- **E-mail s poukazem:** kód je v rámečku s nadpisem „Kód poukazu“.
- **Krok 1 objednávky:** tlačítko u termínu se jmenuje „Chci tento termín“ (text `kurzy.pick`).

## 2026-10-30 — Odkaz z e-mailu s poukazem: neutrální hláška při ověřování (rezervace)

Dokud se kód z odkazu `/kurzy?poukaz=KÓD` ověřuje (1–2 s), stránka ukazuje „Ověřuji váš poukaz…“. Dřív v té chvíli svítila zelená „Máte dárkový poukaz“ i u neplatného kódu. Text jde upravit v adminu (Texty webu).

## 2026-10-30 — Typy kurzů místo párování podle názvu, telefon u přihlášek (rezervace)

**Typ kurzu.** Termín kurzu má v databázi nový sloupec `bookings.course_type` (klíč `hlava` / `relief` nebo `none` = jednorázový kurz mimo web). Admin ho vybírá povinně ve všech třech formulářích (rychlé přidání, úprava, denní přehled), po výběru se předvyplní název. Podle typu (ne podle slova v názvu) se párují dárkové poukazy (`/poukazy`, `/api/vouchers/check|redeem|checkout`), kontroluje se uplatnění poukazu a nabízí betonový odlitek (`/api/courses`, `/api/signups/checkout`). **Starší termíny bez typu** se rozpoznají podle názvu jako dřív (`courseTypeKey` v `lib/pricing.ts`), takže nic nepřestane fungovat. Kurz s typem „mimo web“ je vidět v objednávce kurzů, ale poukaz ani odlitek na něj nejdou. API odmítne založení kurzu bez typu a změnu typu nepovolí členovi.

**Čekající přihlášky před změnou termínu.** E-mail o změně nebo zrušení termínu dostávají dál jen potvrzení účastníci. Když ale na termínu čekají přihlášky ke schválení a admin mění čas/místo nebo termín ruší, API vrátí kód `pending_signups` se seznamem (jméno, telefon, počet osob) a admin uvidí žlutý box: nejdřív přihlášky přijmout nebo odmítnout, nebo čekajícím zavolat a pokračovat tlačítkem „Zavolám jim, pokračovat“ (`confirmPending`).

**Telefon u běžných přihlášek.** Telefon z formuláře `/kurzy` se ukládá do vlastního pole `course_signups.phone` (dřív jen text „Tel: …“ v poznámce). Platí pro přihlášku bez ceny i pro kartu (telefon jde přes metadata Stripe do webhooku). Špatný telefon vrátí chybu, prázdný je v pořádku. Telefon je v admin e-mailu „Nová přihláška na kurz“ i v seznamu přihlášek.

## 2026-10-30 — Opravy po testech: režim poukazu na /kurzy, texty, ceny, název ateliéru (rezervace)

**Režim poukazu z e-mailu.** Tlačítko v e-mailu u poukazu bez termínu se jmenuje „Využít poukaz a vybrat termín“ a vede na `/kurzy?poukaz=KÓD`. Stránka teď kód ověří hned při načtení (nové API `POST /api/vouchers/check`, nic nezapisuje) a přepne se do režimu poukazu: hláška „Váš poukaz … platí na kurz … pro N míst“, jen termíny kurzu z poukazu s dostatkem volných míst, bez nabídky nákupu („Koupit“) a bez bloku „Kurz na míru pro skupinu“, s odkazem „Nechci využít poukaz, chci kurz koupit“. Po výběru termínu odpadá krok 2 (počet míst, odlitek a kód určuje poukaz) a rovnou následují údaje s tlačítkem „Přihlásit se na kurz“. **Opravená chyba:** dřív se kód při výběru termínu mazal (`resetVoucher()`), zákazník viděl běžný nákup a musel kód zadávat znovu. Neplatný, použitý nebo prošlý kód ukáže hlášku s odkazem na rezervace@. Běžný vstup na `/kurzy` bez kódu a ruční zadání kódu přes „Mám dárkový poukaz“ fungují jako dřív.

**Telefon u uplatnění poukazu** se ukládá do pole `course_signups.phone` (povinný, kontrola `cleanPhone`), ne do poznámky; u běžných přihlášek zůstává zatím v poznámce („Tel: …“).

**E-maily.** Oslovení je u všech výchozích šablon „Dobrý den,“ bez jména (dřív „Dobrý den Milan Švolba,“). Odesílatel i patička i předměty a titulky používají „Ateliér na pobřeží“ (s diakritikou, malé p). Nahoře v e-mailech je logo ateliéru (`public/logo.png`, výška 36 px). E-mail s kódem poukazu bez termínu: zkrácený odstavec („Obdarovaný si ho vybere sám, stačí kliknout na tlačítko níže. Kód se doplní automaticky…“) a záložní věta s ručním zadáním kódu; texty jsou NÁVRH schválený Milanem 2026-10-30.

**Formuláře.** Popisek „Vaše jméno“ na `/poukazy` je „Jméno a příjmení“ (stejně u obdarovaného a na stránce kontaktu). Ceny ve formulářích jsou ve tvaru „8 270 Kč“ s pevnými mezerami (nový `lib/money.ts`, `kc()` a `num()`).

**Ne v této změně:** typy kurzů místo párování podle názvu (`claude/zadani-typy-kurzu.md`), odlitek při uplatnění poukazu (čeká na volbu A/B/C), telefon u běžných přihlášek do vlastního pole, úprava vzhledu e-mailů podle design systému (zatím jen logo).

---

## 2026-10-29 — E-maily o změně a zrušení termínu kurzu mají vlastní šablony (rezervace)

Po testu dorazil účastníkovi kurzu e-mail se starým textem „administrátor upravil termín vašeho kurzu“ a s interním názvem místnosti „Celý ateliér / kurz“. Pro kurzy jsou teď dvě nové šablony (editovatelné v adminu): `course_changed` („Změna termínu kurzu …“, původní a nový termín, omluva, místo zůstává potvrzené, nabídka jiného řešení) a `course_cancelled` („Zrušení termínu kurzu …“, nejdřív náhradní termín s omluvou a drobnou pozorností, vratka platby jen když náhradní termín nevyhovuje; druh pozornosti, například sleva na odlitek, Milan teprve určí a doplní do šablony). Šablony `booking_changed` a `booking_cancelled` zůstávají pro pronájmy a rezervace míst. Texty jsou psané podle `DESIGN.md` (vykání, vstřícně, s alternativou) a jsou NÁVRH ke schválení Milanem. Kontakt v textu je `rezervace@ateliernapobrezi.cz`, ověřit, že schránka funguje.
## 2026-10-29 — Drobnosti e-mailů: odkaz na mapu u adresy, věta u kontaktu (rezervace)

Adresa ateliéru v e-mailech (blok „Kde nás najdete“ u poukazu s termínem a v potvrzení uplatnění poukazu, výchozí text šablony „Kurz potvrzen“) je teď vlastní odkaz na Mapy.com (`STUDIO_MAP_URL` v `lib/email.ts`). Gmail si dřív adresu převáděl na odkaz sám a špatně ho ohraničil (odkaz začínal až od „pobřeží“). Věta u kontaktu na obdarovaného končí „ozveme se na tento kontakt“. Pozor: pokud byla šablona „Kurz potvrzen“ upravená v adminu, uložený text se změnou výchozího nepřepíše.

---

## 2026-10-29 — Kontakt na obdarovaného u poukazu s pevným termínem; změny termínu jdou přihlášeným (rezervace)

U poukazu s pevným termínem je po zaplacení rovnou potvrzená přihláška, ale kontakt u ní byl jen kupující. Nově: formulář poukazu (`/poukazy`) po výběru termínu ukáže blok „Kontakty pro případ změny termínu“ – telefon kupujícího je povinný, e-mail a telefon obdarovaného nepovinné (kontrola `cleanPhone`/`validEmail` v `lib/signupContact.ts`, server v `/api/vouchers/checkout`). Údaje se ukládají k poukazu (`vouchers.buyer_phone`, `recipient_email`, `recipient_phone`) i k přihlášce (`course_signups.phone` = obdarovaný, jinak kupující; `notify_email` = e-mail obdarovaného). Kupující může kontakt doplnit nebo změnit později přes odkaz v e-mailu s poukazem: stránka `/poukazy/kontakt?t=TOKEN` a API `/api/vouchers/contact` (GET/POST). Odkaz používá tajný token poukazu (`vouchers.manage_token`), ne kód poukazu, protože kód se předává obdarovanému; po uložení se aktualizuje přihláška a adminům přijde e-mail „Doplněn kontakt na obdarovaného“. E-mail s kódem poukazu s pevným termínem ukazuje, jaký kontakt máme, a tlačítko „Doplnit/Změnit kontakt na obdarovaného“. E-mail s kódem poukazu bez termínu má tlačítko „Použít kód poukazu“, které vede na `/kurzy?poukaz=KÓD`; stránka kurzů kód předvyplní, otevře pole poukazu a ukáže hlášku `kurzy.voucher.fromLink`.

Oprava mezery: když admin přesunul nebo zrušil termín kurzu, e-mail o změně dostal jen kontakt zadaný u rezervace, ne přihlášení účastníci. Teď (`PATCH`/`DELETE /api/bookings/:id`, funkce `notifyCourseSignups` v `lib/email.ts`) e-mail dostanou i potvrzené přihlášky, a to obdarovaný, když máme jeho e-mail, jinak kupující (`signupNotifyTo`); adresy se nedublují. Zaškrtávátko „Informovat“ je u kurzu vždy použitelné a mluví o přihlášených. Storno přihlášky v adminu se také posílá na e-mail obdarovaného, když ho máme. V adminu se u přihlášek ukazuje telefon a e-mail obdarovaného, u poukazů kontakty kupujícího i obdarovaného. Při zrušení termínu se vratky neposílají automaticky, řeší se u každé přihlášky zvlášť (zůstává tak, jak to bylo).

---

## 2026-10-29 — Texty e-mailů a hlášek po testu poukazů a plateb (rezervace)

Úpravy po zkušebních platbách: e-mail s kódem poukazu začíná „Dobrý den,“ (bez celého jména kupujícího), uvádí hodnotu poukazu a větu, že ho lze přeposlat obdarovanému; věta o uplatnění je rodově neutrální („Místo bude hned potvrzené“). U poukazu s pevným termínem a v potvrzení uplatnění poukazu přibyl blok „Kde nás najdete“ a „Co s sebou“ (`STUDIO_INFO_HTML` v `lib/email.ts`). Admin e-mail o novém poukazu má částku ve tvaru „12 170 Kč“ (`fmtKc`). V podkladech „Doklad k vystavení“ se u soukromé osoby bez adresy píše „neuvedena (zjednodušený doklad do 10 000 Kč)“ místo samotné „Česko“ (`addressLine` už nepovažuje samotnou zemi za adresu, platí i v adminu). V kroku 2 při uplatnění poukazu je nadpis „Váš poukaz je platný“ (`kurzy.step2.titleVoucher`) místo „Kolik míst chcete rezervovat?“. Hláška po zaplacení kurzu i po uplatnění poukazu: „Máte rezervováno. Místo je vaše a nikdo vám ho nevyfoukne. Děkujeme, těšíme se na vás. Potvrzení vám přijde e-mailem.“ (`kurzy.pay.ok`, `kurzy.voucher.ok`).

---

## 2026-10-29 — Poukaz po zaplacení: tlačítko „Zpátky na web“ (rezervace)

Děkovací stránka `/poukazy?platba=ok` má v bílé kartě černé tlačítko „Zpátky na web“ (vede na `https://ateliernapobrezi.cz`), aby zákazník po zaplacení nezůstal bez další cesty. Dosud tam byl jen malý šedý odkaz „← Zpět na web ateliéru“ nad logem. Změna je v `app/poukazy/page.tsx`. Stránka po zrušené platbě tlačítko nemá, protože tam zůstává formulář.

---

## 2026-10-29 — Dárkové poukazy: tlačítka přímo v kartách kurzů, bez referencí (web)

Na `/darkove-poukazy` se z pravého sloupce odstranily reference („Co říkají lidé, kteří kurz zkusili“) a celá spodní sekce „Koupit dárkový poukaz“. Tlačítka „Koupit poukaz“ jsou teď přímo v kartách kurzů (Modelování hlavy, Modelování reliéfu) nad odkazem „Co je v ceně a víc o kurzu“ a vedou na `rezervace.ateliernapobrezi.cz/poukazy?kurz=hlava` / `?kurz=relief`. Texty tlačítek zůstávají editovatelné (`poukazy_cta_hlava`, `poukazy_cta_relief`). Věta „Nevíte, který kurz vybrat…“ je pod kartami, kotva `#poptavka` je na sekci „Který kurz darujete“ (funguje tlačítko v hero). Sekce FAQ změnila pozadí na bílé, aby se střídaly pruhy. Nepoužité klíče (`poukazy_reference_*`, `poukazy_form_heading`, `poukazy_form_lead`) zůstávají v `content.json`. Ověřeno živě na desktopu i v šířce 390 px.

---

## 2026-10-29 — Nedokončená platba neblokuje místa tomu samému zákazníkovi (rezervace)

Při kliknutí na „Zaplatit“ se místa na termínu drží 35 minut. Když se zákazník ze stránky Stripe vrátil a zkusil to znovu, jeho předchozí pokus pořád držel místa a ukázalo se „Na tomto termínu už není dost volných míst“, i když seznam termínů ukazoval volno (seznam držená místa nepočítá). Nově se u platby ukládá, kdo ji zahájil (`payments.hold_key` = e-mail malými písmeny), a před kontrolou kapacity v `/api/signups/checkout` i `/api/vouchers/checkout` se dřívější nedokončené pokusy téhož e-mailu na stejném termínu uvolní: otevřená platební stránka se ve Stripe ukončí (`expireStripeSession`) a platba se označí jako vypršelá. Dokončená platba se nikdy neruší, a když ukončení ve Stripe selže, držení zůstane jako dřív (vyprší samo). Cizí nedokončené platby místa nadále drží celých 35 minut.

---

## 2026-10-29 — Firemní a fakturační údaje ve vlastním formuláři, ARES (rezervace)

Fakturační údaje se už nesbírají na stránce Stripe, ale v našem formuláři (krok 3 u kurzů, formulář poukazu): volba „Nakupuji na firmu (doklad na IČO)“ otevře IČO (povinné, kontrola kontrolního součtu), název firmy, adresu a DIČ (nepovinné, jen plátci DPH). Po zadání správného IČO se zbytek sám doplní z ARES (nová veřejná cesta `GET /api/ares?ico=`, `lib/ares.ts`; zákazník údaje může upravit, při nedostupnosti ARES se vyplní ručně). Soukromé osoby žádné další pole nevyplňují, adresu jen když objednávka přesáhne 10 000 Kč (`SIMPLIFIED_LIMIT_CZK` v `lib/billingInput.ts`, hranici zjednodušeného daňového dokladu a pravidlo má potvrdit účetní). Server údaje znovu zkontroluje v obou cestách `/api/signups/checkout` a `/api/vouchers/checkout`, uloží je k platbě (nový sloupec `payments.billing_input`) a po zaplacení mají v podkladech k dokladu přednost před údaji ze Stripe (`mergeBilling` v `lib/invoices.ts`; jméno kontaktní osoby je z formuláře). Stripe Checkout už nesbírá IČO/DIČ ani „Nakupuji na firmu“ (`tax_id_collection` a vlastní pole IČO odstraněny), adresu si žádá jen `billing_address_collection: auto` podle potřeby karty. Shrnutí objednávky v kroku 4 ukazuje údaje firmy. Při dosažení 6 míst (největší počet online) se v kroku 2 u kurzu a ve formuláři poukazu ukáže vysvětlení, že větší skupina jde přes poptávku „Pro skupinu — domluvit termín“ (text `kurzy.step2.maxSeats`) a tlačítko „Domluvit termín pro skupinu“ (`kurzy.step2.maxSeatsButton`), které otevře formulář poptávky na míru, aby zákazník nehledal, proč nejde přidat další místo. Chybová hláška u platby (například o IČO) se maže při změně kroku a při úpravě údajů, aby neukazovala starý problém.

---

## 2026-10-29 — Doklady: doladění podkladů, IČO, oznámení při změně ceny (rezervace)

Po zkušební platbě na ostrém webu (testovací klíče) doladěno: e-mail „Doklad k vystavení“ chodí jen na adresy z proměnné `INVOICE_EMAILS` (výchozí milan.svolba@gmail.com; Petr ho už nedostává), místo technického „eu_vat“ se píše „DIČ“, datum v položce je „31. 10. 2026“, zemi vypisuje česky. Stripe Checkout má nové nepovinné pole „IČO (jen pro firmy, nepovinné)“ (`custom_fields`, klíč `ico`), protože Stripe pro Česko nabízí jen DIČ; název firmy se bere z `customer_details.business_name`, když zákazník zaškrtne „Nakupuji na firmu“, jinak zůstává jméno držitele karty. Stejné údaje ukazuje panel „Doklad k vystavení“ v adminu (pomocné funkce v novém `lib/invoiceFormat.ts`). Dále: tlačítko přihlášky u kurzu bez ceny ukazuje při odesílání „Odesílám…“ (nový text `kurzy.signup.busy`) místo „Přesměrovávám na platbu…“, hláška pod počtem míst správně skloňuje („Zbývá 1 volné místo“, „Zbývají 2 volná místa“, „Zbývá 5 volných míst“; text `kurzy.step2.hint` má nové proměnné remaining a places, upravený vlastní text v adminu zůstane fungovat), Když zákazník zaškrtne „Nakupuji na firmu“ a nevyplní IČO (Stripe neumí pole povinné jen podmíněně), upozorní na to e-mail i admin, ať se IČO dohledá v ARES. A úprava rezervace s „Informovat rezervistu“ pošle e-mail o změně termínu jen když se opravdu změnilo místo nebo čas (změna ceny nebo kapacity zákazníka neobtěžuje).

---

## 2026-10-27 — Platby naostro: fakturační údaje a fronta „Doklad k vystavení“ (rezervace)

Daňové doklady za kurzy a poukazy se vystavují ručně v Caflou, Stripe žádnou fakturu nevystavuje (`invoice_creation` se nepoužívá). Stripe Checkout (`lib/stripe.ts`) teď povinně sbírá fakturační adresu a volitelně IČO/DIČ (`billing_address_collection`, `tax_id_collection`). Po zaplacení (webhook) se údaje uloží do tabulky `payments` (nové sloupce kind, description, billing, paid_at, invoice_status, invoice_number, invoice_issued_at, correction_needed; modul `lib/invoices.ts`) a adminům přijde e-mail „Doklad k vystavení“ s odběratelem, částkou, rozpadem DPH 21 % (základ = částka / 1,21) a datem přijetí platby (= DUZP, k potvrzení účetní). Zákazník dostane upozornění, že potvrzení ze Stripe není daňový doklad a faktura přijde zvlášť (u poukazu přímo v e-mailu s kódem, u kurzu samostatným e-mailem). V adminu přibyl panel „Doklad k vystavení“ (tlačítko Vystaveno s nepovinným číslem dokladu, po 5 dnech se řádek zvýrazní jako po lhůtě; lhůtu upřesní účetní). Vratka (storno) označí platbu jako „vystavit opravný doklad“. Firemní akce jsou na veřejných Kurzech skryté už dřív. Pozdější krok: vystavování přes Caflou API. Členství se tímhle nemění.

---

## 2026-10-25 — Home: fotka areálu zarovnaná s nadpisem sekce „Místo konání“ (web)

V `index.php` jsou nadpis a úvodní věta sekce s fotkou areálu Kolinea (`home_story_heading`, `home_story_quote`) přesunuty z řádku přes celou šířku do levého sloupce dvousloupcové mřížky (`grid-2` s `align-items:start`). Fotka tak začíná ve stejné výšce jako nadpis a nadpis se zalamuje na šířku bloku vedle fotky. Na mobilu zůstává pořadí nadpis → text → fotka. Texty a jejich klíče beze změny. Nasazeno přes FTP plugin (`forpsi-ftp`) s automatickou zálohou původního souboru a ověřeno naživo (desktop i úzký displej).

---

## 2026-10-25 — Odkaz zpět na hlavní web v hlavičce rezervací (rezervace)

Logo v hlavičce teď vede na `https://ateliernapobrezi.cz` (dřív na úvodní rozpis rezervací), nad hlavičkou přibyl malý textový odkaz „← Zpět na web ateliéru“ (nový `components/BackToSite.tsx`, v administraci se neukazuje), protože ne každý ví, že logo je klikací (doporučení NN/g). Aby se z Kurzů dalo vrátit na rozpis, přibyl do menu v `HeaderNav.tsx` odkaz „Rezervace“ (mimo úvodní stránku). E-maily se tím neřeší.

Navíc dialog před odchodem z rozdělaného formuláře (`components/LeaveLink.tsx`, používá ho logo i textový odkaz): „Opravdu už odcházíte? Místo zatím není zarezervované.“ s tlačítky „Dokončit rezervaci“ (hlavní, vpravo) a „Odejít“. Ukáže se jen když je v některém formuláři vyplněné textové pole (jméno, kontakt, poznámka); předvyplněné datum a čas se nepočítají. U zavření záložky nebo tlačítka Zpět v prohlížeči jde jen o standardní hlášku prohlížeče, její text změnit nejde. Do `DESIGN.md` (6.2) přibyl řádek tónu pro tuhle situaci a pravidlo, že u rozhodování vyhrává srozumitelnost před humorem.

---

## 2026-10-25 — Opravy překlepů a odkazů tlačítek na hlavním webu (web)

V `data/content.json` opraveno 10 textových klíčů: „tembulding“ → teambuilding, „činnosi“ → činnosti, „všednách“ → všedních, „něvenujete“ → nevěnujete (2×), „přítelky“ → přítelkyni, „v ateléru“ → v ateliéru a chybějící mezera, rozbitá věta „zpracovats tématem“ → „zpracovat“ (návrh, ke schválení Milanem), „pohodlném“ → pohodlné, „nednesete“ → neodnesete, dvojité tečky v patičce a kartě Firemní akce. Úvodní stránka: tlačítka měla odkazy jen podle pevných záloh v `index.php`, takže „Zjistit více o pronájmu“ vedlo na rezervace, „Kontaktovat nás“ na /pronajem a „Vybrat termín kurzu“ na /kontakt. Přidány klíče `hero_pronajem_btn_primary_target` (`pronajem`), `hero_pronajem_btn_secondary_target` (`kontakt`) a `banner_home_button_target` (`kurzy_vyber`) — jdou měnit v adminu. Postup: stažení `content.json`, přesné náhrady textu s kontrolou počtu výskytů a platnosti JSON, nahrání zpět (záloha původního souboru na Milanově počítači), ověření shody otisku na serveru a vykreslených stránek. Poučení: velký `content.json` neupravovat přepisem z paměti, ale stažením a přesnými náhradami.

---

## 2026-10-25 — DESIGN.md: design system a UX writing pravidla (web + rezervace)

Do kořene repa přidán `DESIGN.md` — jediný zdroj pravdy o vzhledu (tokeny: barvy, písma, zaoblení, mezery), komponentách a obsahových pravidlech (hlas, slovník, formáty, vzory microcopy) pro web i rezervační systém. Formát: YAML tokeny + text, inspirováno Google DESIGN.md (alpha) a DTCG; čtou ho lidé i AI agenti. Hodnoty převzaty z produkčního `styles.css` a ověřeny proti `tailwind.config.ts`, `layout.tsx` a `app/page.tsx` (stavy veřejného kalendáře). Součástí je seznam otevřených bodů z auditu (překlepy, kontrast textu v akcentní barvě, viditelný fokus ve formulářích, barvy kalendáře mimo značkovou paletu). Validátor `@google/design.md lint` zatím nespuštěn.

---

## 2026-10-24 — Sledování zdroje zájemců „Odkud o nás víte?“ (rezervace)

Přidáno pole „Odkud o nás víte?“ do rezervačního formuláře, přihlášky na kurz i formuláře pro dárkové poukazy — ukládá se jako nový sloupec `heard_about` v tabulkách `bookings`, `course_signups` a `vouchers`. Přibyl admin přehled statistik zdrojů (`/api/admin/referral-stats`) pro vyhodnocení, odkud lidé nejčastěji přicházejí. Vyvíjeno na větvi `odkud-o-nas-vite`, otevřen PR #8 (https://github.com/milansvolba/atelier-rezervace/pull/8).

## 2026-10-24 — Tučné písmo (Ctrl+B) v inline editaci textů (web)

Do inline editace textů na webu (`t-edit` pole) přidána podpora tučného písma přes Ctrl+B / Cmd+B — označený text se obalí do `**...**`, při uložení se převede na `<strong>`. Stejný princip jako dosavadní zápis odkazů `[text](url)`, bez nutnosti měnit `content.json`.

## 2026-10-24 — Darkové poukazy: oprava tlačítek, přehození sekcí, akordeon u kurzů (web)

Na stránce `darkove-poukazy.php` opravena špatně nastylovaná tlačítka „Koupit poukaz“ (chyběla základní třída `btn`, zůstala jen `btn-primary`). Sekce s nabídkou kurzů a cenou teď jde vidět hned po úvodních faktech, až pod ní návod na postup objednání (dřív to bylo obráceně). Karty kurzů v nabídce rozšířeny o rozklikávací akordeon s dalšími informacemi (náplň kurzu, co je v ceně, odkaz na detail kurzu), aby lidé nemuseli odcházet ze stránky pro víc informací.

## 2026-10-23 — Oprava inline editace a obrázek na darkove-poukazy.php (web)

Stránka `darkove-poukazy.php` měla všechny texty obalené navíc funkcí `e(t(...))` místo samotného `t(...)` — to u přihlášeného admina rozbíjelo inline editaci (span `t-edit` se zobrazoval jako escapovaný text místo fungujícího pole). Opraveno na stejný zápis jako na ostatních stránkách. Přidán nový editovatelný obrázek v hero sekci (`poukazy_hero_image`, přes `render_editable_image`) — stejný mechanismus nahrávání jako jinde na webu (`img-edit` + `/save-image`), pro vizuál/fotku dárkového poukazu. FAQ odpovědi na stránce teď taky nejsou dvakrát escapované (umožní v budoucnu vložit odkaz).

## 2026-10-23 — P2 bezpečnostní/přístupnostní balíček, nová 404 stránka, oprava darkove-poukazy.php (web)

Přidán `sitemap.xml` (12 URL) a odkaz na něj v `robots.txt`. Do `.htaccess` doplněny standardní HTTP security hlavičky (X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy) a `ErrorDocument 404 /404`. Do `styles.css` přidán `.skip-link` styl a na všech 13 veřejných stránek přidán skip-link + `#main` kotva (přístupnost pro klávesnici). Nová stránka `404.php` ve stylu webu s mini-rozcestníkem (kurzy, pronájem, firemní akce, dárkové poukazy) a prolinkovaným textem na klíčová slova. Při té příležitosti opraven `darkove-poukazy.php`: chybělo `<?=` u `render_main_nav()`, `render_footer()` a `render_analytics_banner()`, takže se na stránce tiše nevykreslovala hlavička s logem, patička ani cookie lišta — teď fixed. Vše provedeno přes plugin forpsi-ftp a živě ověřeno.

## 2026-10-20 — Veřejný kalendář se třemi stavy (rezervace)
Bez přihlášení se v kalendáři a legendě ukazuje Volno, Rezervováno a Čeká na schválení. Příprava a úklid se zobrazují jako rezervováno; hláška při kolizi je obecná („Tento termín není k dispozici“). Důvody (úklid, příprava, firemní akce) vidí jen členové a admin. Odstraněn vysvětlující odstavec pod legendou.

## 2026-10-20 — Příprava a úklid v2: okna kolem akce podle role (rezervace)
Přepsáno `lib/prep.ts` podle příkladů Milana. Okna kolem akce na CELÝ ateliér (konstanty nahoře v souboru): akce od 12:00 dál = příprava téhož dne 8:00–14:00 a úklid následující den 8:00–12:00; dopolední akce (začíná před 12:00, končí do 13:00) = příprava den předtím 12:00–20:00 a úklid téhož dne od 12:00 do 20:00. Příklady: 26. 11. 2026 akce od 17:00 → 26. 11. 8–14 příprava, 27. 11. dopoledne úklid; 29. 10. 2026 školení 8–12 → 28. 10. odpoledne příprava, 29. 10. 12–20 úklid.
V oknech smí: admin vše (jen on je může přebít, i při schvalování žádosti), člen jen jednotlivé stoly a okno (ne celý ateliér, klubovnu ani pingpong), veřejnost nic. Platí i obráceně: novou akci na celý ateliér nelze vložit, pokud by její příprava nebo úklid zasáhly do cizí rezervace (admin může). Kontroluje se v `/api/requests`, `/api/bookings` a `/api/bookings/[id]` s rolí ze session.
Kalendáře: veřejný půlden dostane stav „příprava/úklid“ (šedá s pruhy). V admin kalendáři člen v týdenním přehledu vidí u zamčených míst „probíhá úklid“ nebo „příprava“ (admin jen jako informaci), v denním rozpisu je pruh s poznámkou. Předpoklady: úklid po večerní akci je následující den 8–12; okna se počítají po kalendářních dnech bez ohledu na víkendy a svátky.
Test: skript s 24 případy (oba příklady, role, nová akce, půldny) prošel; vizuálně netestováno (build lokálně nejde).

## 2026-10-20 — Příprava a úklid před akcí na celý ateliér + barvy veřejného kalendáře (rezervace)
Pravidlo (`lib/prep.ts`, `findPrepConflictFor` v `lib/data.ts`): rezervace celého ateliéru (kurz, firemní akce, pronájem) potřebuje volný půlden na přípravu. Akce od 12:00 dál blokuje dopoledne 8:00–12:00 téhož dne, akce začínající před 12:00 blokuje odpoledne 12:00–20:00 dne předtím. Platí oboustranně (nová akce nesmí zasáhnout do přípravy jiné ani naopak), kontroluje se při veřejné žádosti, vytvoření a úpravě rezervace i při schválení žádosti (409 s vysvětlením). Týká se jen resource „atelier“, členové si mohou rezervovat jednotlivá místa mimo čas samotné akce a po přihlášení vidí akci na celý ateliér s názvem.
Veřejný kalendář (`app/page.tsx`): stejné barvy jako admin (volno zelená, rezervováno šedá, čeká na schválení žlutá, příprava a úklid světlejší šedá s pruhy); každý den je rozdělený na dopoledne (levá půlka) a odpoledne (pravá půlka). Formulář žádosti předem varuje před obsazeným termínem i před kolizí s přípravou a odeslání v takovém případě zablokuje; chybu ze serveru ukáže doslovně. Modrá „na vyžádání“ zrušena.
Netestováno vizuálně (build lokálně nejde kvůli Google Fonts); logika pravidla ověřena skriptem (11 případů) a stavy půlek dne skriptem.

## 2026-10-20 — Počet odlitků místo „pro každého“ (rezervace)
Betonový odlitek už není ano/ne pro všechny: u jedné osoby je zaškrtávátko, u víc osob výběr 0 až počet osob (tlačítko „pro každého“). Platí na `/poukazy` i v objednávce kurzu na `/kurzy`. Server počítá cenu z počtu (`clampCastings`, `computeOrder(…, castings, …)`), do Stripe jde položka odlitku s tímto množstvím, metadata `casting` nese počet. Poukaz má nový sloupec `vouchers.casting_count` (starší poukazy s `casting = true` se berou jako odlitky pro všechny). Počet vidí admin v přehledu poukazů, v e-mailech a v poznámce přihlášky.

## 2026-10-19 — Dárkové poukazy na kurzy (rezervace) — na větvi `claude/vouchers-store`, zatím nenasazeno
Nákup: stránka `/poukazy` (kurz hlava/reliéf, 1–6 osob se stejnou skupinovou slevou jako u kurzů, volitelný odlitek, volitelný pevný termín, jméno/e-mail kupujícího, jméno obdarovaného, vzkaz; `?kurz=hlava|relief` předvybere kurz). Cena je vždy z ceníku poukazů (`VOUCHER_COURSES`), počítá ji server v `POST /api/vouchers/checkout`. Po zaplacení webhook (`meta.kind === "voucher"`, `lib/vouchers.ts` `handleVoucherPaid`) vytvoří poukaz (kód ATL-XXXX-XXXX, platnost 12 měsíců), pošle kupujícímu e-mail s kódem a adminům upozornění; idempotence přes unikátní index `vouchers_stripe_session_idx`. Poukaz s pevným termínem rovnou vytvoří potvrzenou přihlášku.
Uplatnění: na `/kurzy` v kroku 2 odkaz „Mám dárkový poukaz“ → kód → `POST /api/vouchers/redeem` (poukaz se atomicky označí jako uplatněný, vznikne potvrzená přihláška na celý počet osob poukazu, kontrola kapacity, kurzu a platnosti; e-mail obdarovanému i adminům). Poukaz s pevným termínem se znovu uplatnit nedá. Texty jsou v `lib/uiTexts.ts` (skupina „Dárkový poukaz“).
Admin: místo panelu Slevové stupně je přehled poukazů s tlačítkem „Označit jako uplatněný“ / „Vrátit mezi aktivní“ (`GET /api/vouchers`, `PATCH /api/vouchers/:id`). API `discount-tiers` zůstává, jen se nezobrazuje.
Netestováno end-to-end (Stripe sandbox + DB na preview nasazení); typecheck prochází. PDF poukaz zatím není.

## 2026-10-19 — Množstevní slevy podle počtu lidí + volitelný betonový odlitek (rezervace)
Nový `lib/pricing.ts`: sleva 2 os. 5 %, 3–4 os. 10 %, 5–6 os. 15 % (pevně v kódu; stará tabulka discount_tiers a její panel v adminu už se na cenu nepoužívají). Odlitek (hlava 3 900 Kč, reliéf 3 100 Kč za osobu, podle názvu kurzu) je checkbox v kroku 2 průvodce, počítá se pro všechny účastníky bez slevy a jde do Stripe Checkoutu jako druhá položka (`extraItems` v createCheckoutSession, stejná sazba DPH); částku počítá server. Informace o odlitku se zapíše do poznámky přihlášky.

## 2026-10-19 — Storno přihlášky na kurz + vratka přes Stripe (rezervace)
V detailu termínu kurzu (admin) je seznam potvrzených účastníků s tlačítkem „Stornovat“. Nabídne navrženou vratku podle pravidla (7+ dní do kurzu 100 %, 3–6 dní 50 %, 0–2 dny 0 %), částku lze upravit; vratka jde přes Stripe Refunds API (`POST /api/signups/:id/cancel`, GET dává náhled), přihláška dostane stav `cancelled` (místa se uvolní) a nepovinně odejde e-mail `sendSignupCancelledEmail` (zatím pevný text, ne šablona). Tabulka `payments` má nové sloupce payment_intent, amount_czk, signup_id, refunded_czk (naplňuje webhook; starší platby bez nich vratku přes appku nedostanou – vrátit ručně ve Stripe).

## 2026-10-19 — Logo zarovnané s levým okrajem obsahu; slevy v pravém sloupci adminu (rezervace)
Nový `components/AppShell.tsx` obaluje stránku a na `/admin` od lg rozšíří celý obal (hlavička i obsah) na `max-w-7xl`, takže logo i menu lícují s okraji obsahu; `<main>` v adminu už nepoužívá „breakout“. Na mobilu zůstává standardní úzký obal s okrajem px-4 (logo vlevo, stejný okraj jako obsah). Slevové stupně přesunuty do pravého sloupce, breakpoint dvou sloupců je lg, v detailu akce je přepínač „Firemní akce“.

## 2026-10-19 — Dvousloupcový admin, nové barvy kalendáře, obsazený termín nejde požádat (rezervace)
Admin rezervací (`app/admin/page.tsx`) je na široké obrazovce (xl, od 1280 px) ve dvou sloupcích: kalendář vlevo, vpravo žádosti ke schválení, přihlášky a Nejbližší akce; stránka se na xl roztáhne přes úzký kontejner (do 1280 px). Na menších obrazovkách a mobilu zůstává jeden sloupec. Barvy kalendáře: volno = jemně zelená, obsazeno/zablokováno jiným místem = šedá (nejde rezervovat), čeká na schválení = žlutá. `POST /api/requests` (veřejná žádost) odmítne obsazený termín hláškou „Tento termín je už obsazený“ (409, bez názvu akce). Veřejnosti (nepřihlášeným) API vrací jen obsazenost bez názvů a kontaktů (`publicSafe`).

## 2026-10-19 — Firemní akce skryté na veřejných Kurzech (rezervace)
Termín kurzu jde v adminu označit jako **firemní akci** (detail rezervace, Změnit, zaškrtávátko „Firemní akce (skrýt na veřejných Kurzech)“). Příznak je v tabulce `course_flags` (`lib/courseFlags.ts`, API `GET/PUT /api/bookings/:id/corporate`, jen admin). Taková akce se nevrací z `GET /api/courses` (tedy ani na veřejné stránce `/kurzy` a na webu) a `POST /api/signups` i `POST /api/signups/checkout` ji odmítnou (403). Kolize s ostatními rezervacemi se řeší jako dosud: termín na prostoru „celý ateliér“ blokuje ostatní místa při zápisu člena/admina i při schválení žádosti (`findConflict`); veřejná žádost o pronájem se v konfliktním čase může odeslat, ale nejde schválit.

## 2026-10-19 — Děkovací stránka po zaplacení členství (rezervace)
Po platbě se člen vrací na `/clenstvi?platba=ok` (poděkování, co dál, tlačítko do rezervací; funguje i bez přihlášení), po zrušení platby na `/clenstvi?platba=zrusena` (hláška, že se nic nestrhlo). Úvod před platbou i poděkování jsou v jednom souboru `app/clenstvi/page.tsx`. Platba i zrušení členství otestovány ve Stripe sandboxu.

## 2026-10-19 — Členství zdarma a datum konce zrušeného členství (rezervace)
Účet člena má přepínač „Zdarma“ (guestlist): sloupec `membership_free` v `users`; takový člen nedostane v uvítacím e-mailu odkaz na platbu, v Účtech je „člen zdarma“, odkaz „Členství“ se mu nezobrazuje (`/api/auth/me` vrací `membershipFree`) a `/api/membership/manage` ho přesměruje s hláškou. Přepínat jde při přidání účtu i později (`PATCH /api/users/:id`, jen admin). Webhook nově zpracovává `customer.subscription.updated` a ukládá `membership_ends_at` (zrušené předplatné doběhne ke konci zaplaceného období); v Účtech pak „členství zaplaceno, končí D. M. RRRR“. Účtování předplatného zůstává ke dni přihlášení člena (bez poměrných faktur). Role „Partner“ (mezistupeň mezi adminem a členem) odložena.

## 2026-10-19 — Zjednodušená rezervace pro členy, DPH ve Stripe (rezervace)
Člen (ne admin) ve formuláři „Nová rezervace“ nevyplňuje Kategorii ani Kdo/co: jméno se bere z účtu, kategorie je vždy pronájem. Pole Kontakt nahradilo zaškrtávátko „Chci potvrzení e-mailem“ (při zaškrtnutí se do kontaktu uloží e-mail z účtu; ten se používá pro upozornění na změnu/zrušení — samostatný potvrzovací e-mail při vytvoření zatím neexistuje). `POST /api/bookings` pro člena vynucuje jméno z účtu, kategorii pronájem a ignoruje cenu/kapacitu. Dále: sazba DPH ve Stripe přes env `STRIPE_TAX_RATE_ID` (členství i platby za kurzy), nová stránka `/clenstvi` (úvod před platbou členství; uvítací e-mail odkazuje sem).

## 2026-10-19 — Členství v klubu: platba předplatného přes Stripe (rezervace)
Člen dostane v uvítacím e-mailu odkaz na platbu měsíčního předplatného (Stripe Checkout, režim subscription; cena z env `STRIPE_MEMBERSHIP_PRICE_ID`). Odkaz `/api/membership/manage?token=…` platí 30 dní. Po přihlášení má člen nahoře odkaz „Členství“ (platba, nebo zákaznický portál Stripe: karta, faktury, zrušení). Webhook (`lib/membership.ts`) nastavuje stav členství (`none/active/past_due/canceled`, sloupce `membership_status`, `stripe_customer_id`, `stripe_subscription_id` v tabulce `users`) z událostí `checkout.session.completed` (subscription), `invoice.paid`, `invoice.payment_failed`, `customer.subscription.deleted`. Stav je vidět v adminu v panelu Účty. Faktury s číslem vystavuje Stripe.

## 2026-10-15 — O ateliéru, editovatelné menu a patička, odkazy v textech, video a „Jak se k nám dostat“ (web)

Souhrn série úprav hlavního webu z jednoho dne (dopsáno zpětně 25. 10.). Změny jsou v `inc/content.php`, `styles.css`, příslušných stránkách a v textech (`data/content.json`).

- **Stránka „O ateliéru“** (`o-atelieru.php`) nahradila „Lidé“. `lide.php` je nyní jen trvalé přesměrování 301 na `/o-atelieru`. Pořadí sekcí: příběh (`#pribeh`) → Making of (`#making-of`, viditelné jen s videem, adminovi vždy) → Proč nechceme plevelit svět novými věcmi (`#upcyklace`) → lidé (`#lide`, karty `#petr` a `#milan`). Nové klíče textů `oat_*`, původní `lide_*`/`person_*`/`people_*` zůstaly; klíč cíle `lide` v `internal_link_targets()` zůstal jako alias.
- **Odkazy přímo v textech**: v libovolném inline textu lze psát `[text](cíl)`; cíl je `#kotva`, `stranka#kotva`, klíč z `internal_link_targets()`, `https://…` (nové okno), `mailto:` nebo `tel:`. Řeší `t_link_markup()` (vstup se nejdřív escapuje, jiné cíle zůstanou textem). Adminovi `t()` přidá `data-raw`; v edit módu se ukáže zdrojový zápis, po uložení textu s odkazem se stránka obnoví.
- **Enter v inline editoru** vloží nový odstavec, Shift+Enter nový řádek. Ukládá se jako `\n\n` / `\n`, na webu se vykreslí jako `<br><br>` / `<br>`.
- **Edit mód neotevírá odkazy**: třída `t-editing` na `body` a globální capture-listener na kliknutí, takže jde klikat do textu uvnitř odkazů, tlačítek a karet.
- **Klikatelné karty** (`.card-clickable`, tzv. stretched link) u tří boxů „Co u nás najdete“ na Home; třetí box „Firemní akce a teambuilding“ vede na `/firemni-akce`.
- **Hlavní menu a patička** jsou společné funkce `render_main_nav()` a `render_footer()` místo kopie v každé stránce (kromě skryté `obchod.php`). Data v `content.json`: `main_menu`, `footer_menu`, `footer_contact` (JSON seznamy `{label, target, url?}`; `target` je klíč z registru, `custom` nebo `none`). V dolní liště admina jsou tlačítka „Upravit menu“ a „Upravit patičku“. Položka se zobrazí jen když cílová stránka existuje (`menu_target_exists()`).
- **Video (YouTube)**: `render_editable_video()` — veřejnost nevidí nic, dokud není video; admin odkaz přidává, mění nebo odebírá tlačítkem. Iframe `youtube-nocookie.com` se načte až po kliknutí, náhled z YouTube jen po souhlasu s cookies. Použito na `kurz-relief.php`, `kurz-modelovani-hlavy.php` a v sekci Making of na O ateliéru.
- **Kontakt — Jak se k nám dostat** (`#jak-se-k-nam`): rychlé karty (nová třída `.quickfact-grid-3`), vlakem z Prahy, Pardubic, Kutné Hory a Poděbrad, cesta od nádraží, autem, v okolí; sloty na nákres cesty a foto vchodu jsou pro veřejnost skryté, dokud se nenahrají.

**Poučení:** (1) Při testu kliků v prohlížeči přes nástroj platí souřadnice ze screenshotu, ne CSS pixely. (2) Po uložení `styles.css` může otevřená záložka držet starou verzi, dokud se stránka nenačte znovu (cache-busting `?v=` se změní až s novým HTML).

---

## 2026-10-14 — Analytics MVP: GA4 + Search Console + Microsoft Clarity + cookie lišta (web + rezervace)

Na obou systémech (ateliernapobrezi.cz i rezervace.ateliernapobrezi.cz) zavedena základní návštěvnost/analytika: Google Analytics 4 (`G-3D28LW4JGC`), Search Console (ověřeno přes meta tag) a Microsoft Clarity (`yxhpksh1yt`), společně s GDPR cookie lištou (Přijmout/Odmítnout), která teprve po souhlasu načte GA4 a Clarity skripty (`cookie_consent` cookie, platnost 1 rok).

**Web (PHP):** lištu a podmíněné načítání skriptů řeší `render_analytics_banner()` v `inc/content.php`, vykreslené na všech stránkách.

**Rezervace (Next.js):** nová komponenta `components/AnalyticsConsent.tsx` (client komponenta, stejná logika/cookie/ID jako na webu, jen přepsaná do Reactu a stylovaná přes Tailwind brand paletu appky), vykreslená v `app/layout.tsx`. K tomu přidán jednoduchý GA4 event `vyber_terminu_kurzu` (kategorie `rezervace`, s názvem kurzu a datem) při kliknutí na konkrétní vypsaný termín na /kurzy — zatím jen tenhle jeden signál záměru, bez celého konverzního trychtýře (ten přijde, až se doladí prodejní/rezervační cesty).

Živě ověřeno na obou systémech (lišta se zobrazí/schová podle volby, cookie přežije reload, GA4+Clarity skripty se načtou až po Přijmout, dataLayer event ověřen v konzoli). Zbývá doporučit Milanovi nainstalovat do Chromu Google Analytics Opt-out Browser Add-on, ať mu vlastní návštěvy nezkreslují statistiky.

---

## 2026-10-14 — Průvodce objednávkou kurzu, živá cena, potvrzení v adminu (rezervace)

**/kurzy:** přihláška je teď průvodce ve 4 krocích (termín → počet míst 1–6 → kontakt → shrnutí a platba). Cena a skupinová sleva se přepočítají hned po výběru počtu míst a zůstávají vidět v hlavičce kroků (zákazník ví, kolik zaplatí, ještě než se dostane na Stripe); k tomu nabídka "přidejte ještě N míst a získáte slevu X %". Telefon je nepovinný (u pronájmu bude povinný). Všechny texty průvodce jsou ve `lib/uiTexts.ts` (klíč, popis, výchozí znění) — připraveno pro budoucí správu textů v adminu.

**/admin:** po uložení termínu, schválení/zamítnutí žádosti nebo přihlášky a uložení slevy se dole zobrazí krátká potvrzovací hláška (`toast()` v `app/admin/page.tsx`).

**Oprava:** první nasazení admin hlášek rozbilo build (hláška se při vkládání dostala mezi `async` a `function createBooking`); opraveno, build prošel. Poučení: při vkládání kódu přes marker `function X` hlídat předchozí klíčové slovo (`async`).

## 2026-10-14 — Online platba kurzu přes Stripe Checkout (rezervace)

Na `/kurzy` se kurz s cenou platí hned: tlačítko "Zaplatit a rezervovat" zavolá `POST /api/signups/checkout`, které spočítá cenu na serveru (cena × počet míst, skupinová sleva podle počtu míst v objednávce vůči kapacitě, max 6 míst online) a přesměruje na hostovanou platební stránku Stripe (karty, Apple Pay, Google Pay). Po zaplacení webhook `POST /api/stripe/webhook` (ověřený podpis) vytvoří rovnou **potvrzenou** přihlášku a pošle e-maily. Místa se po dobu platby drží v nové tabulce `payments` (35 min). Stripe voláme přes REST (`lib/stripe.ts`), bez npm balíčku. Nové env proměnné: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`. Zatím jen sandbox; členství, pronájem a drobný prodej přijdou později.

## 2026-09-17 — 48 CMS polí v admin.php se nikdy neukládalo a zobrazovalo prázdno na živém webu (web)

**Co se stalo:** Milan hlásil, že cokoliv vyplní v CMS, se "nikde nepropíše" — a to napříč mnoha různými sekcemi, ne jen na jednom místě jako u předchozího bugu s Referencemi.

**Skutečná příčina:** Systémová kontrola ukázala, že `admin.php` obsahuje 98 formulářových polí (`name="c[...]"`), ale `content_defaults()` v `inc/content.php` i `data/content.json` měly jen 52 klíčů. Chybělo přesně 48 polí — všechny 4 tagy/tlačítka v hero slidech (`hero_kurzy_tag`, `hero_pronajem_tag`, 4× `hero_*_btn_*`), obě karty pod hero bannerem na homepage (`home_card1/2_*`), všech 5 CTA bannerů (`banner_home/kurzy/pronajem/lide/reference_*`), 4 boxy "Co vás čeká" na Kurzech (`kurzy_box1-4_*`), kroky a cílové skupiny na Pronájmu (`pronajem_step*`, `pronajem_aud1-4_*`, `pronajem_atmosfera`, `pronajem_vyuziti`). Protože žádný z těchto klíčů nebyl v `content_defaults()` ani v `content.json`, `save_content()` je při každém uložení odjakživa tiše zahazovala (viz `array_intersect_key` mechanismus popsaný v předchozím záznamu) — bez ohledu na opravu `save_content()` z dřívějška dnes, protože ta řeší jen ochranu už existujících klíčů, ne úplně chybějící. Navíc PHP šablony (`kurzy.php`, `pronajem.php`, `index.php` atd.) čtou tyhle klíče přímo bez fallbacku (`<?= e($c['banner_kurzy_title']) ?>`), takže se na živém webu reálně zobrazovalo prázdno — např. celý CTA banner na Kurzech byl viditelně prázdný (prázdný nadpis, text i tlačítko), stejně tak zbylé 4 bannery a mnoho dalších sekcí.

**Oprava:** Napsal jsem srovnávací skript (admin.php pole vs. content_defaults() vs. content.json) a doplnil všech 48 chybějících klíčů najednou do obou souborů s rozumným výchozím textem, aby weby přestaly zobrazovat prázdná místa. Ověřeno živě na všech dotčených stránkách (Domů, Kurzy, Pronájem, Lidé, Reference) — bannery, hero tagy/tlačítka, karty i boxy se teď zobrazují a půjde je přes admin.php i reálně upravit a uložit.

**Poučení do budoucna:** Kdykoliv se v `admin.php` objeví nové pole, zkontrolovat rovnou při zavedení všechny tři místa (viz skill), ne až když si toho Milan všimne o týdny později. Při podezření na plošný problém s CMS ukládáním vždy nejdřív spočítat a porovnat počty klíčů v `admin.php`/`content_defaults()`/`content.json` (pár řádků JS/regexu) místo ověřování pole po poli — je to řádově rychlejší a najde to najednou všechny postižené případy, ne jen ten nahlášený.

---

## 2026-09-17 — Sdílený náhled odkazu (og:image) ukazoval generický placeholder (web)

**Co se stalo:** Při sdílení odkazu na web (WhatsApp) se zobrazoval statický obrázek `images/og-image.jpg` nesouvisející s aktuálním obsahem webu — nikdo si nevšiml, že se od zavedení nikdy needitoval.

**Oprava:** `og:image` v `index.php` přesměrován přímo na existující `images/hero-kurzy.jpg` (fotka z hero slidu na homepage/Kurzech), s cache-busting verzí (`?v=<?= @filemtime(...) ?>`), stejně jako u `styles.css`. Text `og:title`/`og:description`/meta description zůstává beze změny (Milan to prošel, je to v pořádku) — jen si všimni, že meta description ještě zmiňuje "brzy i obchod s uměleckými potřebami", což už neplatí od skrytí Obchodu z menu — až bude na Obchod čas, zvážit i tenhle text.

---

## 2026-09-17 — Oprava ukládání mini CMS: nová pole se ztrácela, stará se resetovala na placeholdery (web)

**Co se stalo:** Milan zkoušel v adminu vyplnit nový "Hlavní nadpis" a "Úvodní text nad referencemi" na Reference, uložil, ale nic se nepropsalo — po uložení byly obě pole prázdná i na živém webu.

**Skutečná příčina (dvě různé chyby najednou):** `inc/content.php` má `content_defaults()` — pevný seznam "povolených" klíčů CMS obsahu — a `save_content()`, která při každém uložení dělá `array_merge($defaults, array_intersect_key($data, $defaults))`. To znamená: (1) `reference_heading` byl přidán do `content.json` a do formuláře v `admin.php`, ale nikdo ho nepřidal do `content_defaults()` — `array_intersect_key` ho proto při každém uložení potichu zahodil, takže se nedal uložit nikdy, bez ohledu na to, co Milan napsal. (2) Mnohem závažnější: `save_content()` stavěla nový obsah nad `$defaults` (pevně zakódované výchozí texty), ne nad aktuálním obsahem `content.json` — takže jakékoli pole, které zrovna nebylo součástí odeslaného POSTu (typicky kvůli staré/neobnovené záložce s admin.php, viz předchozí záznamy o tomhle problému), se při uložení tiše přepsalo zpátky na pevně zakódovaný placeholder text (např. "Termín bude upřesněn.") — ne že by se jen nezměnilo, ono se aktivně vrátilo na výchozí hodnotu z kódu.

**Oprava:** `reference_heading` doplněn do `content_defaults()`. `save_content()` přepsána tak, aby stavěla na `load_content()` (aktuální reálný obsah `content.json`), ne na `$defaults` — chybějící pole v POSTu teď zůstanou beze změny místo resetu na placeholder. Zároveň jsou jako "povolené" klíče uznávané i ty, co už reálně existují v `content.json`, i když je někdo zapomene zapsat do `content_defaults()` — samoopravné chování pro přesně tuhle situaci. Hodnoty `reference_heading` a `testimonials_intro` ručně obnoveny na správný text.

**Poučení do budoucna:** při přidání nového CMS pole je potřeba zapsat klíč na TŘECH místech, ne dvou: `content.json` (data), `admin.php` (formulářové pole) — a nově navíc `inc/content.php` → `content_defaults()` (whitelist). Vynechání třetího kroku field neuloží vůbec, tiše a bez chybové hlášky. Tahle oprava navíc snižuje (ale nemusí úplně vyloučit) riziko z dřívějších záznamů o přepisování obsahu starou/otevřenou záložkou admin.php.

---

## 2026-09-17 — Zarovnání H1 na Reference zpět do standardního sloupce (web)

Milan upozornil, že nadpis "Co říkají naši účastníci" po předchozí úpravě (viz záznam níže) vypadá "příliš vlevo". Příčina: hero `.container` na této stránce dostal `max-width:none`, takže na širokých obrazovkách začínal nadpis hned u okraje okna (24px), zatímco logo v hlavičce i karty referencí/banner pod ním zůstávaly ve standardním centrovaném 1120px sloupci — nadpis tak vizuálně nelícoval se zbytkem stránky. Řešení: `max-width:none` odstraněno, hero sekce Reference je zpátky ve stejném 1120px sloupci jako všechno ostatní na stránce i webu. Nadpis je krátký a stejně nedosahoval na okraje ani v "širokém" režimu, takže tímhle se nic vizuálně neztrácí — jen se získává konzistentní zarovnání s logem a obsahem níže.

---

## 2026-09-17 — Editovatelný text tlačítek na hero slidech homepage (web)

## 2026-09-17 — Editovatelný tag nad nadpisem na hero slidech homepage (web)

## 2026-09-17 — Cache-busting u styles.css (web) — oprava + poučení

## 2026-09-17 — Editovatelný hlavní nadpis na Reference, šířka na celou stránku (web)

Nadpis "Co říkají naši účastníci" nad referencemi byl natvrdo v `reference.php` a navíc uměle rozdělený na dva řádky tvrdým `<br>` uprostřed textu. Přidán nový klíč `reference_heading` do `content.json` (výchozí hodnota = původní text, ale jako jeden přirozený řádek bez `<br>`), `reference.php` ho čte přes `e($c['reference_heading'])`, a v `admin.php` přibylo pole "Hlavní nadpis" do fieldsetu "Reference" (nad "Úvodní text nad referencemi"). Zároveň byl z obalového `.container` v hero sekci této stránky odstraněný `max-width` (inline `style="...;max-width:none;"`), takže nadpis (a zbytek hero bloku) už není omezený na standardní 1120px sloupec sdílený se zbytkem webu, ale využívá celou dostupnou šířku stránky — důležité hlavně pro delší budoucí znění nadpisu přes CMS, které by se v úzkém sloupci mohlo zalamovat nevzhledně.

---

**Co se stalo:** po úpravě `.logo-img` v `styles.css` (viz záznam níže) hlásil Milan, že logo vypadá špatně i na velké obrazovce, přestože živý soubor na serveru byl už opravený a syntakticky v pořádku. Příčina: `styles.css` se ve všech stránkách linkuje jako `<link rel="stylesheet" href="styles.css">` bez verze/cache-busting parametru, a server pro něj neposílá `Cache-Control` ani `ETag` (jen `Last-Modified`) — prohlížeč tak po běžné navigaci (ne hard-refresh) klidně dál servíruje starou verzi z disk cache, i dlouho po uložení nové. Tohle není nový bug, je to vlastnost webu od začátku — dřív si toho nikdo nevšiml, protože změny CSS byly řídké nebo si je Milan neověřoval hned po uložení.

**Oprava:** do `<head>` všech 9 stránek, které `styles.css` používají (`index.php`, `kurzy.php`, `kurz-modelovani-hlavy.php`, `kurz-relief.php`, `pronajem.php`, `kontakt.php`, `lide.php`, `obchod.php`, `reference.php` — `admin.php` má vlastní inline styly, netýká se ho), přidán automatický cache-busting: `<link rel="stylesheet" href="styles.css?v=<?= @filemtime(__DIR__ . '/styles.css') ?>">`. Verze se generuje z modifikačního času souboru na serveru, takže se mění automaticky při každé budoucí úpravě `styles.css` bez nutnosti si na to pamatovat — a starý CSS by se tímhle způsobem už neměl nikomu "zaseknout" v cache.

**Poučení do budoucna:** po každé úpravě `styles.css` (nebo jiného staticky linkovaného souboru bez cache-busting verze) počítat s tím, že živé ověření přes vlastní fetch s `cache:'no-store'` nebo `?cb=` parametrem NEZARUČUJE, že totéž uvidí Milan ve svém běžném prohlížeči — jeho prohlížeč může mít starou verzi v cache, dokud neudělá hard refresh. Cache-busting v `<link>`/`<script>` tagu je systémová oprava tohohle problému pro `styles.css`; pokud se do budoucna přidá další staticky linkovaný soubor bez cache-busting verze (další CSS/JS), zvážit stejný vzor rovnou, ať se scénář neopakuje.

---

## 2026-09-17 — Zmenšení loga v hlavičce na mobilu (web)

Logo (`.logo-img`, wordmark s pevnou výškou 40px) na úzkých mobilních šířkách (320–400px) zabíralo cca polovinu šířky hlavičky a vizuálně přetěžovalo layout vedle hamburger menu — technicky nepřetékalo, ale působilo nevyváženě/příliš dominantně. V `styles.css` přidány dvě media query úpravy: `.logo-img { height: 30px; }` uvnitř existujícího `@media (max-width: 760px)` bloku (sdíleného s pravidly pro hamburger menu) a nová `@media (max-width: 380px) { .logo-img { height: 26px; } }` pro nejužší telefony. Ověřeno na živém webu při 320px, 375px a 1440px šířce — na velkých obrazovkách beze změny (40px), na mobilu logo teď proporčně menší a nechává hamburgeru víc prostoru.

---

Malý štítek/eyebrow nad H1 na obou slidech `.hero-slider` na Domů ("Odpočinkové výtvarné kurzy", "Pronájem prostoru") byl natvrdo v `index.php` (`<span class="slide-tag">...</span>`). Přidány 2 nové klíče do `content.json` (`hero_kurzy_tag`, `hero_pronajem_tag`, výchozí hodnoty = původní texty, vizuálně beze změny), `index.php` je čte přes `e($c[...])`, a v `admin.php` přibylo pole "Tag nad nadpisem" do obou fieldsetů "Homepage — slide Kurzy/Pronájem".

---

Oba slidy v `.hero-slider` na Domů (Kurzy, Pronájem) měly text obou tlačítek ("Vybrat termín kurzu"/"Poptat termín" a "Více informací") natvrdo v `index.php`. Přidány 4 nové klíče do `content.json` (`hero_kurzy_btn_primary`, `hero_kurzy_btn_secondary`, `hero_pronajem_btn_primary`, `hero_pronajem_btn_secondary`, výchozí hodnoty = původní texty, vizuálně beze změny), `index.php` je čte přes `e($c[...])`, a v `admin.php` přibyla pole "Text tlačítka (rezervace)" a "Text tlačítka (odkaz)" do obou fieldsetů "Homepage — slide Kurzy/Pronájem".

---

## 2026-09-17 — Auto-mazání starých rezervací + kompaktní "Nejbližší akce" v adminu (rezervace)

Adminův přehled by časem narůstal do nekonečné délky. Řešení ve dvou krocích:

1. **Data:** appka teď drží jen aktuální a předchozí kalendářní měsíc — `lib/data.ts` má lazy `pruneOldBookings()` (bez cronu, kontrola nejvýš jednou za 6 hodin při `store.all()`), který maže `bookings` starší než začátek předminulého měsíce. `course_signups` mají `ON DELETE CASCADE` na `booking_id`, smažou se automaticky spolu s rezervací.
2. **UI:** sekce "Moje rezervace" (neomezený seznam všech budoucích rezervací) nahrazena kompaktním blokem "Nejbližší akce" — zobrazí jen první 3 položky, zbytek shrne řádkem "+ N dalších — najdeš je v kalendáři výše" (kalendář/denní rozpis nad tím stejně vše obsahuje).

---

## 2026-09-17 — Přejmenování zdroje "Stůl 1" na "Stůl s monitorem" (rezervace)

Milan chystá plánek prostoru pro lepší orientaci — do té doby přejmenován popisek zdroje `stul1` (interní ID beze změny) z "Stůl 1" na "Stůl s monitorem": `RESOURCE_LABELS` v `lib/types.ts`, `RESOURCE_OPTIONS` v `app/admin/page.tsx` a zmínka v `README.md`.

---

## 2026-09-17 — Overlay gradient hero slideru: modrá → šedá (web)

Overlay přes fotky v `.hero-slider` (homepage) používal tmavě modrý (námořnický) gradient `rgba(15, 21, 38, ...)` shodný s `--color-navy`. Na žádost Milana změněno na neutrální šedou `rgba(26, 26, 26, ...)` se stejnou průhledností a rozložením (82 % / 58 % / 28 %) — text zůstává stejně čitelný, jen bez modrého nádechu.

---

## 2026-09-17 — Zmenšení hero bannerů (web)

Na žádost Milana zmenšeny hero bannery zhruba o 20 %: homepage `.hero-slider` `min-height` 640px → 512px (styles.css), Kurzy vnitřní `<section class="hero">` padding 90px/30px → 72px/24px (inline styl v kurzy.php). Pronájem hero banner nemá (jen běžný `.hero` header), takže se ho úprava netýká.

---

## 2026-09-15 — Feed pro Google/Apple kalendář (rezervace)

Nová veřejná (ale netušitelná) route `GET /api/calendar.ics` vrací všechny potvrzené rezervace jako iCalendar feed — v mobilu jde přidat přes Google Kalendář → Nastavení → "Z URL" (`https://rezervace.ateliernapobrezi.cz/api/calendar.ics?token=...`). Přístup hlídá sdílený token v query stringu (env `CALENDAR_FEED_TOKEN`, nastavuje se ve Vercelu), přihlášení kalendářové appky neumí. Časy se posílají s `TZID=Europe/Prague` (napevno zabudovaná pravidla CET/CEST, ať feed nezávisí na časovém pásmu serverless runtime). Google/Apple si feed obnovují po svém (řádově hodiny) — nejde to z naší strany urychlit ani "pushnout", to je limitace odběru kalendáře přes URL, ne naší appky.

---

## 2026-09-15 — Veřejná stránka: navigace v kalendáři + upozornění na kolizní termín; admin: slevy přesunuty dolů (rezervace)

Na veřejné stránce šlo listovat jen "dnešek a dál" bez možnosti přepnout na jiný týden/měsíc/kvartál/rok — teď je tam stejná navigace (‹ › a "Dnes") jako v adminu. Formulář žádosti navíc upozorní (bez blokace odeslání), pokud zvolený termín koliduje s už potvrzenou rezervací — text v duchu "prostor už má zamluvený někdo jiný, ale zkusíme to nějak vymyslet, případně najdeme jiný termín". V adminu se sekce "Slevy pro skupinové objednávky kurzu" přesunula z horní části stránky až na úplný konec (za všechny pohledy kalendáře) — kalendář a přehled jsou to, co admin potřebuje vidět nejdřív a nejčastěji, nastavení slev je spíš occasional setup.

---

## 2026-08-20 — Kurzy: rozcestník + detailní stránky pro jednotlivé kurzy (web)

`kurzy.php` je teď rozcestník (hero, karty kurzů, „Co vás čeká", průvodce, FAQ) — termíny a reference u jednotlivých kurzů se přesunuly na dvě nové stránky `kurz-modelovani-hlavy.php` a `kurz-relief.php`. Každá detailní stránka má vlastní úvodní text (`course1_detail_intro`/`course2_detail_intro` v `content.json`, fallback na starý `course{n}_desc`), fotky přes `img_src()` s placeholderem (Milan doplní FTP uploadem souborů `images/course1_1.jpg`, `course1_2.jpg`, `course2_1.jpg`, `course2_2.jpg` — bez nutnosti další úpravy kódu), termíny z `get_cached_courses()` a reference z `build_testimonials()`, obojí filtrované klíčovým slovem podle kurzu (název termínu/tag reference obsahuje „hlav" resp. „reliéf"/"relief"), a vlastní přesný `Course` schema.org blok. Karty na `kurzy.php` teď místo externího odkazu na rezervaci vedou na tyhle detailní stránky („Zobrazit detail a termíny"). Starý nepřesný jednotný schema.org blok (jen pro kurz 1, se všemi referencemi) byl z `kurzy.php` odstraněn. Oprava dokumentace: dřívější popis flow „Koupit → Pro jednotlivce/Pro skupinu" (modal) v `web-ateliernapobrezi.md` neodpovídal realitě — živý kód měl vždy jen prostý odkaz „Vybrat termín" na rezervaci; opraveno tamtéž.

---

## 2026-08-20 — Webhook: okamžitá invalidace cache kurzů při změně rezervace (obojí)

Při vytvoření, úpravě nebo smazání rezervace/termínu kurzu appka rezervace nově pošle webhook na web (`notifyDataChanged()` v `lib/webhooks.ts`, volané ze `store.add`/`store.update`/`store.remove` v `lib/data.ts`). Web přijme POST na `/webhook-invalidate` (ověření sdíleného tajemství v hlavičce `X-Webhook-Secret` přes `hash_equals`) a rovnou přepočítá souborovou cache termínů kurzů (`refresh_courses_cache()` v novém `inc/courses_cache.php`, sdíleném s `kurzy.php`). Dřív se cache obnovovala až po vypršení 5min TTL, teď se projeví změna na Kurzy prakticky okamžitě. Webhook je navržený obecně (typ události + id, příjemce si vždy dotáhne čerstvá data sám) — do budoucna půjde použít i pro jiná místa webu, ne jen tuhle cache. Selhání webhooku (výpadek, timeout 2 s) nijak neovlivní uložení rezervace, jen se nestihne okamžitá invalidace a čeká se na TTL. Detaily viz `dokumentace/rezervace-system.md` (sekce Webhook) a `dokumentace/web-ateliernapobrezi.md` (PHP strana).

---

## 2026-08-20 — Výběr termínu při kliku na buňku s víc rezervacemi (rezervace)

Milan hlásil, že v adminu vidí booknuté termíny, které nejde odstranit. Příčina: v týdenním i denním/měsíčním pohledu kalendáře klik na buňku (místo + den) otevřel detail s tlačítkem Smazat jen když v ní byl přesně jeden potvrzený termín — pokud jich tam bylo víc najednou (zobrazené spojené v textu buňky), klik místo detailu spustil formulář na založení nové rezervace, takže se k mazání/úpravě žádného z nich nedalo dostat. Přidána nová komponenta `BookingPickerModal` — když má buňka víc potvrzených termínů, klik teď nabídne jejich seznam k výběru, a teprve po výběru konkrétního termínu se otevře existující detail se Smazat/Změnit. Ověřeno přes TypeScript build na Vercelu (commit e309156, deployment completed).

---

## 2026-08-20 — Cache pro živé termíny na Kurzy (web)

Stránka /kurzy byla pomalá, protože při každém načtení synchronně čekala na živé volání /api/courses na Vercelu (i s timeoutem 4 s). Přidána souborová cache v kurzy.php (`data/courses_cache.json`, TTL 5 minut): pokud je cache čerstvá, termíny se načtou z ní okamžitě; jinak proběhne živé volání s krátkým timeoutem a cache se přepíše; při selhání živého volání (výpadek/timeout) se použije poslední známá cache místo prázdné stránky. Timeout 2 s se ukázal jako příliš krátký — živé volání běžně nestihlo doběhnout, cache se nikdy nenaplnila — po ověření naživo nastaveno na 3 s.

---

## 2026-08-19 — Fotky u referencí (kruhový ořez) + zvýraznění jmen (web)

Milan chtěl u jednotlivých referencí fotku účastníka, ideálně kruhový ořez, a mírně zvýraznit jména. Řešení:

- Do inc/content.php přidány sdílené funkce `build_testimonials($c)` a `render_testimonial_card($t)` — dřív měly kurzy.php a reference.php každá svou vlastní kopii stejné logiky (stejný problém jako u bia lektora, viz záznam z 17. 8.), teď je to na jednom místě, aby se to znovu nerozjelo.
- Karta reference: fotka (pokud je nahraná) se zobrazí jako kruh 44×44 px vedle jména (`border-radius:50%; object-fit:cover`) — stejný princip jako u foto slotů jinde na webu, žádný přesný ořez při nahrávání není potřeba.
- Jméno zvýrazněno silněji (font-weight 600 místo 500).
- V admin.php přibyly 4 nové foto sloty (Reference 1–4 – fotka) v sekci Fotky — dokud fotka není nahraná, karta funguje beze změny (fotka se prostě nezobrazí).
- Ověřeno naživo na /kurzy i /reference, žádné PHP chyby.

## 2026-08-17 — Doplnění profilu lektora + oprava duplicity bia mezi Kurzy a Lidé (web)

Na základě CV Petra Švolby doplněn odstavec do jeho bia (pole person_petr_bio v CMS): lektorská zkušenost v Lektorském centru GASK v Kutné Hoře, mezinárodní výstavy (Londýn, Brusel, Curych), rezidence v Egon Schiele Art Centru v Českém Krumlově a sympozium Šumakárt (zmíněno i kvůli plánovaným kurzům v přírodě). Při té příležitosti se zjistilo, že stránka kurzy.php měla bio lektora natvrdo napsané v kódu (starší, kratší verze textu) místo napojení na CMS pole — takže úprava přes admin.php se na Kurzech vůbec neprojevila. Opraveno: kurzy.php teď stejně jako lide.php vypisuje person_petr_bio dynamicky (rozdělené na odstavce), takže napříště stačí upravit text na jednom místě a projeví se všude.

## 2026-08-17 — Oprava rozbaleného menu na mobilu (web)

Milan nahlásil, že se na mobilu po rozkliknutí hamburger menu zobrazí jen úzký ořezaný pruh vpravo nahoře místo menu přes celou šířku. Příčina: obal .nav-wrap měl position: relative, ale na mobilu se zmenší jen na šířku tlačítka hamburgeru (protože samotné menu je při zavření vyjmuté z toku přes position: absolute a nepřispívá k jeho šířce) — rozbalené menu (.nav-links, taky position: absolute; left:0; right:0) se pak zarovnalo jen do téhle úzké krabičky u ikony místo celé hlavičky. Oprava: odstraněno position: relative z .nav-wrap — menu se teď zarovná podle nejbližšího pozicovaného předka, kterým je header.site-header (position: sticky, přes celou šířku), takže se rozbalí správně přes celou šířku obrazovky.

## 2026-08-14 — Rozcestník: sticky boční panel v levém okraji stránky (web)

Milan sám navrhl kompromis: pokud by rozcestník byl dost nízký, mohl by být sticky znovu — třeba v levém sloupci. Stránka admin.php má fixní šířku obsahu 760 px a je vystředěná, takže na širších obrazovkách (od ~1200 px) je po stranách volné místo. Do něj teď (přes `position: fixed`) sedí úzký postranní panel s odkazy na všech 7 sekcí (6 stránek + Fotky) — nezabírá žádné místo v hlavním sloupci a nekonkuruje formulářovým polím. Aktuální sekce se v panelu zvýrazňuje podle scrollu (IntersectionObserver). Na užších obrazovkách (pod 1200 px) se panel automaticky skryje a zůstává původní horizontální rozcestník nahoře stránky, aby nic nepřekrývalo obsah. Ověřeno naživo (Milan přihlášený) — panel drží na místě při scrollu, zvýraznění funguje, formulář zůstává celý viditelný.

## 2026-08-14 — Rozcestník: horizontální dlaždice místo svislého seznamu, bez sticky (web)

Milan na živém náhledu upozornil na dvě věci: rozcestník byl moc vysoký (svislý seznam 7 položek), a i po zkrácení by permanentně přilepený (sticky) nahoře zabíral místo, které chce vidět při editaci obsahu níž na stránce. Řešení:

- Rozcestník přeskládán do řádků vedle sebe (flex, 3 sloupce), pod každou stránkou jen krátký popisek — výška klesla z ~430 px na ~230 px.
- Odstraněna sticky pozice — rozcestník je teď normální součástí toku stránky, po scrollu zmizí a neblokuje výhled na editovaná pole.
- Odstraněn i doprovodný scrollspy skript (zvýrazňování aktuální sekce), protože bez sticky nemá smysl.

## 2026-08-14 — Rozcestník v mini CMS podle stránek + odkazy na fotky (web)

Milan chtěl po přihlášení do admin.php rovnou vidět, co lze upravit na jednotlivých stránkách — včetně fotek, ne jen texty. Rozcestník přepracován z jednoduchého seznamu odkazů na strukturovaný výpis podle stránek (Domů, Kurzy, Pronájem, Lidé, Reference, Kontakt): u každé stránky je teď stručný popis, co pod ní jde upravit, a odkaz rovnou na sekci Fotky s počtem fotek, které se k dané stránce vážou. Sekce Fotky dostala vlastní ukotvení (#sec-fotky). Ověřeno naživo, Milan byl v té chvíli přihlášený, takže i vizuálně potvrzeno.

## 2026-08-13 — Rozšíření mini CMS: rozcestník, bannery, boxy a výčty (web)

Na přání Milana rozšířeno, co jde upravovat v admin.php bez zásahu do kódu:

- Přidán rozcestník (rychlá navigace) nahoře ve formuláři, odkazy skáčou na Domů / Kurzy / Pronájem / Lidé / Reference / Kontakt.
- Editovatelné bannery (nadpis, text, tlačítko) na konci stránek Domů, Kurzy, Pronájem, Lidé, Reference — dřív pevně v kódu.
- Editovatelné karty na Domů (2×) a boxy na Kurzy (4×).
- Editovatelné kroky (2 a 3, krok 1 má editovatelný jen nadpis — text obsahuje odkazy na rezervační kalendář a kontakt, zůstává v kódu), cílové skupiny (4×) a položky Atmosféra/Využití na Pronájem. Položka Poloha zůstala napojená na Kontakt e-mail/adresu (contact_address), aby se nezdvojovala.
- V content.json přibylo 44 nových polí, všechny doplněny s výchozím textem shodným s tím, co dřív bylo natvrdo v kódu — žádná změna viditelná na webu, dokud je Milan v CMS neupraví.
- Ověřeno naživo na všech stránkách, žádné chyby.

## 2026-08-13 — Štítky v hero banneru: bílé pozadí, černý text (web)

Milan chtěl místo tmavě zlaté varianty (viz níže, oprava kontrastu) rovnou bílé pozadí s černým textem pro .slide-tag. Upraveno ve styles.css.

## 2026-08-13 — Oprava kontrastu badge na homepage hero (web)

Milan nahlásil špatný kontrast textu v pill badge "Odpočinkové výtvarné kurzy" (přes fotku v hero slideru). Změřeno 1.67:1 (WCAG AA vyžaduje 4.5:1 pro běžný text). Přidána proměnná --color-accent-dark (#6c5319, tmavší zlatá) a použita jako barva textu v .slide-tag místo --color-accent. Nový kontrast 5.33:1. Ostatní barevné prvky (tlačítka, placeholder) prošly kontrolou a jsou v pořádku.

## 2026-08-13 — Font nadpisů: Fraunces → Work Sans (web)

Změněna proměnná --font-display ve styles.css z ozdobného serifu Fraunces na Work Sans (stejný font, co už web používá pro běžný text) — týká se h1–h4 i loga v hlavičce. Jednodušší, čitelnější, stále v souladu se zbytkem webu. Otestováno naživo (pozn.: web nemá cache-control hlavičky na statické soubory, po změně CSS je potřeba tvrdý refresh Cmd/Ctrl+Shift+R, jinak prohlížeč chvíli ukazuje starou verzi).

## 2026-08-13 — Tlačítko Uložit u každého bloku v mini CMS (web)

V admin.php přidáno tlačítko Uložit za každý obsahový blok (Homepage slidy, Kurz 1, Kurz 2, Nejbližší termíny, Pronájem, Kontakt, Lidé) — dřív bylo jen jedno na konci celé stránky. Formulář je pořád jeden celek, takže každé tlačítko uloží všechny sekce najednou, jen je teď po ruce hned u bloku, který se upravuje.

## 2026-08-13 — Obnova zapomenutého hesla do admin.php (web)

Přidána cesta pro případ zapomenutého hesla: nahrání prázdného souboru `data/RESET_PASSWORD` přes FTP zobrazí na `admin.php` místo přihlášení formulář na nastavení nového hesla (bez znalosti starého). Po nastavení se soubor sám smaže. Otestováno naživo (formulář se zobrazil, marker soubor smazán bez uložení nového hesla).

## 2026-08-13 — Draft copy o skupinové slevě na stránce Kurzy (rezervace)

Přidána krátká věta u "Kurz na míru pro skupinu" zmiňující, že skupiny mají výhodnější cenu — zatím jen draft formulace, označeno komentářem v kódu pro finální doladění copy (Milan). Reakce na zjištění, že skupinová sleva (viz výše) nebyla nikde v textu webu zmíněná.

## 2026-08-13 — Výběr typu kurzu: jednotlivec / skupina (web + rezervace)

Na `/kurzy` se termíny kurzů nově seskupují do "témat" podle názvu. Tlačítko "Koupit" nabídne volbu Jednotlivec (filtruje na vypsané termíny, existující přihlašovací formulář) / Skupina (existující formulář poptávky vlastního termínu). Bez nového backendu — využívá existující `/api/signups` a `/api/requests`.

## 2026-08-13 — Skupinové slevy pro kurzy (rezervace)

Nová tabulka `discount_tiers`, API `/api/discount-tiers`, admin rozhraní pro správu tierů, live odhad slevy na formuláři přihlášky. Sleva se počítá z naplněnosti termínu (%), výchozí tiery 100 %→30 %, 83 %→20 %, 67 %→15 %.

## 2026-08-12/13 — Sladění vizuálu rezervačního systému s webem (rezervace)

Vizuální ladění appky podle stylu hlavního webu, opravena zapomenutá stará značka "Kurzy Vysochej" → "Kurzy".

## do 2026-08-12 — Editace e-mailových šablon + log odeslaných e-mailů (rezervace)

14 editovatelných šablon v adminu, ukládání přepisů do `email_templates`, log každého pokusu o odeslání do `email_log`.

## do 2026-08-12 — Oprava rate-limiting chyby v admin.php (web)

Opravena chyba v evidenci neúspěšných přihlašovacích pokusů (`data/admin_login_attempts.php`).

## do 2026-08-12 — Stránka Lidé (web)

Nová stránka `lide.php` + vlastní CMS pole v `content.json`.

## do 2026-08-12 — Clean URLs (web)

Odstraněny `.php` přípony z adres přes `.htaccess`.

## do 2026-08-12 — Úpravy menu (web)

Obchod skrytý z hlavního i patičkového menu (čeká na pseudogalerii). Odebráno "Rezervovat" z hlavičky, silnější CTA na stránce Pronájem.

## do 2026-08-12 — Stránka Reference (web + rezervace)

Scaffold stránky Reference + pruh referencí u Kurzů.

## do 2026-08-12 — Propojení kurzy.php s rezervačním systémem (web + rezervace)

`kurzy.php` živě natahuje vypsané termíny z `/api/courses`.

## do 2026-08-12 — Obohacení stránky Pronájem prostoru (web)

---

*Nové záznamy přidávej nahoru, ve stejném formátu (datum — stručný popis, systém). Podrobnosti architektury patří do `web-ateliernapobrezi.md` / `rezervace-system.md`, sem jen stručný log.*
