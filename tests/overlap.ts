/** Finds text printed on top of other text. Call it on any open page: it returns one line per clash.
 *  Two notes fading into each other are fine, so a clash only counts when it's still there a moment later. */
import type { Page } from 'playwright-core';
export async function overlaps(page: Page, scope = 'body') {
  const first = await look(page, scope); if (!first.length) return first;
  await page.waitForTimeout(600); const still = await look(page, scope); return first.filter((x) => still.includes(x));
}
const look = (page: Page, scope: string) =>
  page.evaluate((scope) => {
    type Box = { t: string; el: Element; pin: Element | null; l: number; r: number; a: number; b: number };
    const boxes: Box[] = [], root = document.querySelector(scope) ?? document.body, walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const pinned = (e: Element | null): Element | null => { for (; e; e = e.parentElement) if (/fixed|sticky/.test(getComputedStyle(e).position)) return e; return null; };
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement!, t = n.textContent!.trim(); if (!t || el.closest('script, style, .cm-editor, .katex, math') || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      /* Accents in formulas belong on top of their letter, so formulas are left out. What a scrolling or cropped box hides can't clash with anything. */
      let clip = { l: -1e6, r: 1e6, a: -1e6, b: 1e6 }; for (let p: Element | null = el; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if (c.clipPath !== 'none' || (c.overflow !== 'visible' && !(p instanceof SVGElement))) { const q = p.getBoundingClientRect(); clip = { l: Math.max(clip.l, q.left), r: Math.min(clip.r, q.right), a: Math.max(clip.a, q.top), b: Math.min(clip.b, q.bottom) }; } }
      const range = document.createRange(); range.selectNodeContents(n); const pin = pinned(el);
      /* The box of a letter is taller than its ink, so only the middle counts. */
      for (const q of range.getClientRects()) { const cut = q.height * 0.24, b = { t: t.slice(0, 40), el, pin, l: Math.max(q.left, clip.l), r: Math.min(q.right, clip.r), a: Math.max(q.top + cut, clip.a), b: Math.min(q.bottom - cut, clip.b) }; if (b.r - b.l > 2 && b.b - b.a > 2) boxes.push(b); }
    }
    const out = new Set<string>(); boxes.sort((x, y) => x.a - y.a);
    boxes.forEach((x, i) => { for (let j = i + 1; j < boxes.length && boxes[j].a < x.b - 1; j++) { const y = boxes[j]; if (x.pin === y.pin && x.el !== y.el && Math.min(x.r, y.r) - Math.max(x.l, y.l) > 1.5 && Math.min(x.b, y.b) - y.a > 1) out.add(`"${x.t}" and "${y.t}" (${x.el.closest('[class]')?.getAttribute('class')} / ${y.el.closest('[class]')?.getAttribute('class')})`); } });
    return [...out];
  }, scope);

/** Finds text that doesn't fit where it was put: cut off by the box around it, sticking out of its card, or right against the card's edge.
 *  Text that ends in "..." on purpose, and boxes you can scroll, are fine. */
/** Bars that stay on screen while you scroll must not cover each other. */
const piles = (page: Page) => page.evaluate(() => {
  const name = (e: Element) => `${e.tagName.toLowerCase()}.${(e.getAttribute('class') ?? '').trim().split(/\s+/).join('.')}`;
  const bars = [...document.querySelectorAll('header, nav, footer, div, aside')].filter((e) => { const c = getComputedStyle(e); if (!/fixed|sticky/.test(c.position) || e.closest('.cm-editor') || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false; const r = e.getBoundingClientRect(); return r.height > 20 && r.bottom > 0 && r.top < innerHeight; });
  return bars.flatMap((a, i) => bars.slice(i + 1).filter((b) => { if (a.contains(b) || b.contains(a)) return false; const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); return Math.min(p.right, q.right) - Math.max(p.left, q.left) > 4 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 3; }).map((b) => `${name(a)} and ${name(b)} cover each other`));
});
export async function spills(page: Page, scope = 'body') {
  const stacked = scope === 'body' ? await piles(page) : []; if (stacked.length) return stacked;
  const first = await fit(page, scope); if (!first.length) return first;
  await page.waitForTimeout(900); const still = await fit(page, scope); return first.filter((x) => still.includes(x));
}
const fit = (page: Page, scope: string) =>
  page.evaluate((scope) => {
    const out = new Set<string>(), root = document.querySelector(scope) ?? document.body, walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const name = (e: Element) => `${e.tagName.toLowerCase()}.${(e.getAttribute('class') ?? '').trim().split(/\s+/).join('.')}`;
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement!, t = n.textContent!.trim(); if (!t || el.closest('script, style, .cm-editor, .katex, math, svg, select, option, textarea, [aria-hidden="true"], .sr, .shot, .pv-card, .mock, .canvas, .view, .leave') || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const range = document.createRange(); range.selectNodeContents(n); const rs = [...range.getClientRects()].filter((q) => q.width > 1); if (!rs.length) continue;
      const q = { l: Math.min(...rs.map((r) => r.left)), r: Math.max(...rs.map((r) => r.right)), a: Math.min(...rs.map((r) => r.top + r.height * 0.2)), b: Math.max(...rs.map((r) => r.bottom - r.height * 0.2)) };
      for (let p: Element | null = el, free = false; p && p !== document.body; p = p.parentElement) {
        const c = getComputedStyle(p), b = p.getBoundingClientRect(); if (/auto|scroll/.test(c.overflowX + c.overflowY)) break;
        const cuts = c.overflowX !== 'visible', dots = c.textOverflow === 'ellipsis' || c.webkitLineClamp !== 'none', card = !free && (c.boxShadow !== 'none' || c.borderTopWidth !== '0px' || c.backgroundColor !== 'rgba(0, 0, 0, 0)') && parseFloat(c.borderTopLeftRadius) >= 5 && c.display !== 'inline';
        if (dots) break;
        const d = Math.max(b.left - q.l, q.r - b.right, b.top - q.a, q.b - b.bottom);
        if ((cuts || card) && b.width > 3 && b.height > 3 && d > 1) { out.add(`"${t.slice(0, 40)}" ${cuts ? 'is cut off by' : 'sticks out of'} ${name(p)} by ${Math.round(d)}px`); break; }
        if (card && b.height > 60 && b.width > 120 && d > -7) { out.add(`"${t.slice(0, 40)}" is only ${Math.round(-d)}px from the edge of ${name(p)}`); break; }
        if (c.position === 'absolute' || c.position === 'fixed') free = true;
      }
    }
    return [...out];
  }, scope);
