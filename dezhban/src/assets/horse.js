// نشان سواران: اسب سفید در حال تاخت. طراحی خود بازی است. قاب ۲۰۰×۲۰۰
export function drawHorse(g, x, y, k, color) {
  g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = g.strokeStyle = color; g.lineCap = g.lineJoin = 'round';
  g.beginPath(); g.moveTo(48, 92); g.quadraticCurveTo(80, 78, 112, 86); g.quadraticCurveTo(134, 76, 142, 40); g.lineTo(150, 28); g.lineTo(155, 38); g.quadraticCurveTo(172, 50, 184, 72); g.lineTo(176, 82); g.lineTo(158, 72); g.quadraticCurveTo(156, 104, 136, 124); g.quadraticCurveTo(104, 136, 76, 126); g.quadraticCurveTo(44, 130, 42, 108); g.closePath(); g.fill();
  const leg = (...p) => { g.lineWidth = 11; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(p[2], p[3]); g.lineTo(p[4], p[5]); g.stroke(); };
  leg(130, 116, 158, 128, 184, 118); leg(122, 120, 142, 146, 166, 154); leg(58, 114, 40, 140, 14, 156); leg(68, 118, 60, 150, 36, 174);
  g.lineWidth = 9; g.beginPath(); g.moveTo(48, 98); g.quadraticCurveTo(22, 84, 4, 106); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(46, 102); g.quadraticCurveTo(24, 98, 10, 122); g.stroke();
  g.lineWidth = 6; for (const [a, b, c, d] of [[140, 44, 118, 40], [136, 58, 112, 56], [130, 72, 104, 70]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2, b - 10, c, d); g.stroke(); }
  g.restore();
}
