// نشان دژ: بز کوهی با شاخ‌های کمانی، طرحی هندسی به سبک سفال‌های کهن. طراحی خود بازی است.
/** کشیدن نشان در قاب ۲۰۰×۲۰۰ */
export function drawIbex(g, x, y, k, color) {
  g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = g.strokeStyle = color; g.lineCap = 'round'; g.lineJoin = 'round';
  // تنه: دو مثلث که در کمر به هم می‌رسند
  g.beginPath(); g.moveTo(42, 104); g.quadraticCurveTo(76, 118, 100, 128); g.quadraticCurveTo(124, 116, 150, 98); g.lineTo(146, 140); g.quadraticCurveTo(120, 138, 100, 138); g.quadraticCurveTo(74, 140, 50, 148); g.closePath(); g.fill();
  g.lineWidth = 7; for (const [a, b, c] of [[52, 140, 46], [64, 140, 66], [134, 134, 130], [144, 130, 150]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, 190); g.stroke(); }
  // گردن و سر
  g.beginPath(); g.moveTo(134, 104); g.lineTo(152, 66); g.lineTo(184, 78); g.lineTo(180, 88); g.lineTo(163, 88); g.lineTo(152, 112); g.closePath(); g.fill(); g.lineWidth = 4; g.beginPath(); g.moveTo(170, 90); g.lineTo(167, 104); g.stroke();
  g.lineWidth = 6; g.beginPath(); g.moveTo(44, 106); g.lineTo(32, 94); g.stroke();
  // شاخ: دو کمان بزرگ با گره
  g.lineWidth = 9; g.beginPath(); g.arc(98, 70, 58, -0.12, -Math.PI * 1.02, true); g.stroke(); g.lineWidth = 6; g.beginPath(); g.arc(98, 74, 42, -0.18, -Math.PI * 0.98, true); g.stroke();
  g.lineWidth = 4; for (let i = 1; i < 11; i++) { const a = -0.12 - i * 0.27, c = Math.cos(a), s = Math.sin(a); g.beginPath(); g.moveTo(98 + c * 62, 70 + s * 62); g.lineTo(98 + c * 70, 70 + s * 70); g.stroke(); }
  g.beginPath(); g.arc(98, 74, 13, 0, 7); g.fill(); g.restore();
}
