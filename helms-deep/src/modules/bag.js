// رابط کوله‌پشتی: شمارنده‌ها، پیام دریافت، نوار هدف و پنجرهٔ B
import { ITEMS } from '../config/items.js';
import { fa } from '../core/fa.js';
const css = `
.bagbar{position:absolute;left:26px;bottom:24px;direction:rtl;text-shadow:0 1px 4px #000}.bagbar .row{display:flex;gap:16px;font-size:17px;font-weight:700}.bagbar .row span{display:flex;gap:5px;align-items:center}.bagbar svg{width:25px;height:25px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.7))}
.wbar{height:4px;margin-top:8px;border-radius:2px;background:rgba(14,21,13,.65);overflow:hidden}.wbar i{display:block;height:100%;width:0;background:#c79a41;transition:width .25s}.wbar.full i{background:#cf4f34}
.gains{position:absolute;left:26px;bottom:78px;display:flex;flex-direction:column-reverse;gap:3px;font-size:16px;font-weight:700;color:#f3d38a;text-shadow:0 1px 5px #000}.gains div{animation:gain 1.9s forwards}@keyframes gain{0%{opacity:0;transform:translateY(8px)}12%,70%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-10px)}}
.target{position:absolute;left:50%;top:calc(50% + 26px);transform:translateX(-50%);width:130px;text-align:center;font-size:14px;text-shadow:0 1px 4px #000;opacity:0;transition:opacity .12s}.target.on{opacity:1}.target div{height:4px;margin-top:5px;border-radius:2px;background:rgba(14,21,13,.65);overflow:hidden}.target i{display:block;height:100%;background:#efe6cf;transition:width .12s}
.bag{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(430px,92vw);padding:24px 28px;background:rgba(15,22,14,.93);border-radius:5px;display:none;box-shadow:0 16px 60px rgba(0,0,0,.6)}.bag.on{display:block}.bag h2{font:700 38px/1 "Markazi Text",serif;color:#f4ead0;margin-bottom:16px}
.bag table{width:100%;border-collapse:collapse;font-size:16px}.bag th{font-weight:400;font-size:13px;color:#a9a48a;text-align:right;padding:0 0 8px}.bag td{padding:9px 0;border-top:1px solid rgba(239,230,207,.13)}.bag td:first-child{display:flex;gap:10px;align-items:center}.bag svg{width:32px;height:32px}.bag td:not(:first-child),.bag th:not(:first-child){text-align:center;width:29%}.bag td:nth-child(2){font-weight:700;color:#f3d38a}
.bag p{margin-top:16px;font-size:14px;color:#d5ccb1;display:flex;justify-content:space-between}.bag .wbar{background:#2b3a28}
.is-touch .bagbar{bottom:auto;top:58px;left:18px}.is-touch .gains{bottom:auto;top:112px;left:18px}.is-touch .bag{pointer-events:auto}`;
export default {
  id: 'bag', label: 'مرتب کردن کوله',
  ready(ctx) {
    const inv = ctx.services.inventory, st = ctx.services.storage, ui = document.getElementById('ui'); if (!inv) return; const s = document.createElement('style'); s.textContent = css; document.head.append(s); const d = (this.d = document.createElement('div')), E = ctx.events, ids = Object.keys(ITEMS), $ = (q) => d.querySelector(q); d.className = 'hide-play';
    d.innerHTML = `<div class="target"><span></span><div><i></i></div></div><div class="gains"></div><div class="bagbar"><div class="row">${ids.map((k) => `<span title="${ITEMS[k].name}">${ITEMS[k].icon}<b data-n="${k}">۰</b></span>`).join('')}</div><div class="wbar"><i></i></div></div>
      <div class="bag"><h2>کوله‌پشتی</h2><table><tr><th></th><th>همراهت</th><th>انبار شهر</th></tr>${ids.map((k) => `<tr><td>${ITEMS[k].icon}${ITEMS[k].name}</td><td data-n="${k}"></td><td data-s="${k}"></td></tr>`).join('')}</table><p><span>وزن بار</span><span class="w"></span></p><div class="wbar"><i></i></div></div>`; ui.prepend(d);
    const paint = () => { d.querySelectorAll('[data-n]').forEach((e) => (e.textContent = fa(inv.items[e.dataset.n]))); d.querySelectorAll('[data-s]').forEach((e) => (e.textContent = fa(st?.items?.[e.dataset.s] ?? 0))); const k = Math.min(1, inv.weight / inv.capacity); d.querySelectorAll('.wbar').forEach((e) => { e.firstChild.style.width = `${k * 100}%`; e.classList.toggle('full', inv.full); }); $('.w').textContent = `${fa(Math.round(inv.weight))} از ${fa(inv.capacity)}`; }; paint();
    const was = { full: false }; E.on('inventory:change', () => { paint(); if (inv.full && !was.full) E.emit('toast', 'کوله پر شد. بارت را ببر انبار شهر'); was.full = inv.full; }); E.on('storage:change', paint); E.on('gather:blocked', () => E.emit('toast', 'کوله پر است. بارت را ببر انبار شهر'));
    E.on('inventory:gain', ({ id, n }) => { const g = $('.gains'), e = document.createElement('div'); e.textContent = `+${fa(n)} ${ITEMS[id].name}`; g.prepend(e); setTimeout(() => e.remove(), 1900); while (g.children.length > 5) g.lastChild.remove(); });
    E.on('ui:target', (t) => { const e = $('.target'); e.classList.toggle('on', !!t); if (t) { e.firstChild.textContent = t.name; $('.target i').style.width = `${t.k * 100}%`; } }); const tog = (v) => $('.bag').classList.toggle('on', v); E.on('action:bag', () => tog()); E.on('ui:pause', () => tog(false)); E.on('action:map', () => tog(false)); $('.bag').onclick = () => tog(false);
  },
  dispose() { this.d?.remove(); },
};
