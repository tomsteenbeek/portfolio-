"use client";
/**
 * Export van het hele dashboard als één zelfstandig HTML-bestand: elke pagina wordt in een verborgen frame opgebouwd
 * met de live gegevens, vastgelegd zoals hij op het scherm staat en samengevoegd. Het menu en de links tussen pagina's
 * werken in het bestand (zonder scripts, via #ankers); knoppen en invoervelden zijn alleen-lezen.
 */
import { BASE_PATH } from "@/lib/base-path";
import { NAVIGATION } from "@/config/navigation";
import { pageKey } from "@/lib/site-export-key";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function pagesFromNav(): string[] {
  const out: string[] = [];
  for (const g of NAVIGATION) if (!g.admin) for (const it of g.items) { out.push(it.href); for (const c of it.children ?? []) out.push(c.href); }
  return out;
}

async function toDataUrl(url: string, cache: Map<string, string>): Promise<string> {
  if (cache.has(url)) return cache.get(url)!;
  try {
    const blob = await (await fetch(url)).blob();
    const data = await new Promise<string>((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.onerror = rej; fr.readAsDataURL(blob); });
    cache.set(url, data); return data;
  } catch { cache.set(url, url); return url; }
}

/** Laadt een pagina in een verborgen frame en wacht tot de inhoud is opgebouwd. */
async function loadFrame(path: string): Promise<HTMLIFrameElement> {
  const f = document.createElement("iframe");
  f.setAttribute("aria-hidden", "true"); f.tabIndex = -1;
  f.style.cssText = "position:fixed;left:-20000px;top:0;width:1440px;height:1000px;border:0;visibility:hidden";
  const [p, q] = path.split("?");
  f.src = `${BASE_PATH}${p === "/" ? "/" : `${p}/`}${q ? `?${q}` : ""}`;
  const loaded = new Promise((r) => { f.onload = r; });
  document.body.appendChild(f);
  await loaded;
  const doc = f.contentDocument!;
  for (let i = 0; i < 300; i++) {
    const h1 = doc.querySelector("main h1");
    const busy = doc.querySelector('main [role="status"].animate-pulse');
    if (h1 && !busy) break;
    await sleep(100);
  }
  await sleep(500);
  return f;
}

type Captured = { key: string; html: string; css: string[] };

const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

async function capture(path: string, keyToId: Map<string, string>, imgIds: Map<string, string>): Promise<Captured> {
  const f = await loadFrame(path);
  try {
    const doc = f.contentDocument!;
    const body = doc.body.cloneNode(true) as HTMLElement;
    // waarden van keuzelijsten en velden overnemen (React zet die als eigenschap, niet als attribuut)
    const srcCtl = doc.body.querySelectorAll("select, input, textarea");
    const dstCtl = body.querySelectorAll("select, input, textarea");
    srcCtl.forEach((el, i) => {
      const d = dstCtl[i];
      if (!d) return;
      if (el.tagName === "SELECT") { const s = el as HTMLSelectElement; Array.from((d as HTMLSelectElement).options).forEach((o, j) => o.toggleAttribute("selected", s.options[j]?.selected ?? false)); }
      else if (el.tagName === "TEXTAREA") d.textContent = (el as HTMLTextAreaElement).value;
      else { const s = el as HTMLInputElement; if (s.type === "checkbox" || s.type === "radio") d.toggleAttribute("checked", s.checked); else d.setAttribute("value", s.value); }
      d.setAttribute("tabindex", "-1");
    });
    body.querySelectorAll('script, noscript, iframe, template, next-route-announcer, .skip-link, .export-hide, [aria-live="polite"][role="status"].fixed').forEach((e) => e.remove());
    body.querySelectorAll("button, [role=button], summary + *").forEach((e) => { if (e.tagName === "BUTTON") e.setAttribute("tabindex", "-1"); });
    body.querySelectorAll("form").forEach((e) => { e.removeAttribute("action"); e.setAttribute("onsubmit", "return false"); });
    body.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href")!;
      if (href.startsWith("#")) { a.removeAttribute("href"); return; }
      const k = pageKey(href, doc.baseURI, BASE_PATH, location.origin);
      if (k === null) { a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener"); return; }
      const id = keyToId.get(k);
      if (id) a.setAttribute("href", `#${id}`);
      else { a.removeAttribute("href"); a.setAttribute("title", "Niet opgenomen in deze export"); }
    });
    // afbeeldingen één keer in het bestand (als achtergrond via een gedeelde klasse), niet per pagina opnieuw
    const live = Array.from(doc.body.querySelectorAll("img"));
    Array.from(body.querySelectorAll("img")).forEach((img, i) => {
      const src = img.getAttribute("src");
      if (!src || src.startsWith("data:")) return;
      const abs = new URL(src, doc.baseURI).href;
      if (!imgIds.has(abs)) imgIds.set(abs, `dx-img-${imgIds.size}`);
      const r = live[i]?.getBoundingClientRect();
      if (r?.width && r.height) img.setAttribute("style", `${img.getAttribute("style") ?? ""};width:${Math.round(r.width)}px;height:${Math.round(r.height)}px`);
      img.setAttribute("src", BLANK); img.removeAttribute("srcset");
      img.classList.add(imgIds.get(abs)!);
    });
    const css: string[] = [];
    for (const sh of Array.from(doc.styleSheets)) {
      try { css.push(Array.from(sh.cssRules).map((r) => r.cssText).join("\n")); } catch { /* andere herkomst: overslaan */ }
    }
    const key = pageKey(f.src, location.href, BASE_PATH, location.origin)!;
    return { key, html: `<div class="${doc.body.className}">${body.innerHTML}</div>`, css };
  } finally { f.remove(); }
}

/** Bouwt het exportbestand. `onProgress` krijgt (klaar, totaal). */
export async function exportSite(objectiveIds: string[], onProgress: (done: number, total: number) => void): Promise<string> {
  const paths = [...new Set([...pagesFromNav(), ...objectiveIds.map((id) => `/doelstellingen/detail?id=${id}`)])];
  const keyToId = new Map<string, string>();
  paths.forEach((p, i) => keyToId.set(pageKey(p, location.origin + "/", "", location.origin)!, `p${i}`));
  const imgIds = new Map<string, string>(); // bron-URL → klasse
  const results: (Captured | null)[] = new Array(paths.length).fill(null);
  let done = 0, next = 0;
  onProgress(0, paths.length);
  const worker = async () => {
    while (next < paths.length) {
      const i = next++;
      try { results[i] = await capture(paths[i], keyToId, imgIds); } catch { results[i] = null; }
      onProgress(++done, paths.length);
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  const css = [...new Set(results.flatMap((r) => r?.css ?? []))].join("\n");
  const cache = new Map<string, string>();
  const imgCss = (await Promise.all([...imgIds].map(async ([url, cls]) => `.${cls}{background:url("${await toDataUrl(url, cache)}") center/contain no-repeat}`))).join("\n");
  const when = new Date().toLocaleString("nl-NL", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Amsterdam" });
  const sections = results.map((r, i) => r ? `<section class="dx-page" id="p${i}">${r.html}</section>` : "").join("\n");
  const htmlClass = document.documentElement.className;
  return `<!doctype html>
<html lang="nl" class="${htmlClass}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Digitale Informatie – momentopname ${when}</title>
<style>${css.replace(/<\/style/gi, "<\\/style")}</style>
<style>${imgCss}</style>
<style>
.dx-page{display:none}.dx-page:target{display:block}body:not(:has(.dx-page:target)) #p0{display:block}
.dx-page button,.dx-page select,.dx-page input,.dx-page textarea{pointer-events:none}
.dx-page [draggable=true]{cursor:default!important}
.dx-banner{background:#fff8e1;color:#5c4400;border-bottom:1px solid #f0d58a;font:13px/1.4 system-ui,sans-serif;padding:6px 16px;text-align:center}
@media (prefers-color-scheme:dark){.dx-banner{background:#3a3000;color:#f5e3a3;border-color:#6b5a10}}
@media print{.dx-banner{display:none}}
</style></head>
<body><div class="dx-banner">Momentopname van het dashboard Digitale Informatie van ${when} · alleen-lezen kopie: klik in het menu om tussen pagina's te wisselen</div>
${sections}
</body></html>`;
}
