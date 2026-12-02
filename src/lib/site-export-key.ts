/**
 * Sleutel van een interne pagina (pad + gesorteerde zoekparameters, zonder basispad en slotstreep),
 * zodat links in de HTML-export naar de juiste vastgelegde pagina kunnen verwijzen. Pure functie.
 */
export function pageKey(href: string, baseUrl: string, basePath: string, origin: string): string | null {
  let u: URL;
  try { u = new URL(href, baseUrl); } catch { return null; }
  if (u.origin !== origin) return null;
  let p = u.pathname;
  if (basePath && (p === basePath || p.startsWith(basePath + "/"))) p = p.slice(basePath.length);
  p = p.replace(/\/+$/, "") || "/";
  const q = new URLSearchParams(u.search); q.sort();
  const s = q.toString();
  return p + (s ? `?${s}` : "");
}
