'use strict';
/** Draws the sprint monitoring charts (SVG) from docs/agile/backlog.json. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const b = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'agile', 'backlog.json'), 'utf8'));
const outDir = path.join(root, 'docs', 'agile', 'charts');
fs.mkdirSync(outDir, { recursive: true });

const W = 640; const H = 320; const P = { l: 48, r: 16, t: 40, b: 44 };
const frame = (title, yMax, yStep, xLabels) => {
  const ih = H - P.t - P.b; const iw = W - P.l - P.r;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Segoe UI, Arial, sans-serif" font-size="11">`;
  s += `<rect width="100%" height="100%" fill="#ffffff"/><text x="${P.l}" y="22" font-size="14" font-weight="600" fill="#0f172a">${title}</text>`;
  for (let v = 0; v <= yMax; v += yStep) {
    const y = P.t + ih - (v / yMax) * ih;
    s += `<line x1="${P.l}" x2="${W - P.r}" y1="${y}" y2="${y}" stroke="#e2e8f0"/><text x="${P.l - 6}" y="${y + 4}" text-anchor="end" fill="#475569">${v}</text>`;
  }
  xLabels.forEach((lab, i) => {
    const x = P.l + (iw * (i + 0.5)) / xLabels.length;
    s += `<text x="${x}" y="${H - P.b + 16}" text-anchor="middle" fill="#475569">${lab}</text>`;
  });
  return { s, ih, iw, y: (v) => P.t + ih - (v / yMax) * ih, x: (i) => P.l + (iw * (i + 0.5)) / xLabels.length };
};
const legend = (items) => items.map(([label, color, dash], i) => `<g transform="translate(${W - P.r - 170},${18 + i * 14 - 8})"><line x1="0" x2="18" y1="0" y2="0" stroke="${color}" stroke-width="3" ${dash ? 'stroke-dasharray="4 3"' : ''}/><text x="24" y="4" fill="#334155">${label}</text></g>`).join('');

// Velocity chart: original plan vs re-plan vs completed.
const sprints = b.sprints.map((s) => s.id);
const v = frame('Velocity: story points per sprint', 35, 5, sprints);
const bw = v.iw / sprints.length / 4;
let vel = v.s;
b.sprints.forEach((s, i) => {
  const orig = b.originalPlan[s.id] || 0;
  [[orig, '#cbd5e1'], [s.planned, '#60a5fa'], [s.completed, '#1d4ed8']].forEach(([val, col], k) => {
    const x = v.x(i) - 1.5 * bw + k * bw;
    vel += `<rect x="${x}" y="${v.y(val)}" width="${bw - 3}" height="${v.y(0) - v.y(val)}" fill="${col}"/>`;
    if (val) vel += `<text x="${x + (bw - 3) / 2}" y="${v.y(val) - 3}" text-anchor="middle" fill="#334155" font-size="10">${val}</text>`;
  });
  vel += `<text x="${v.x(i)}" y="${H - P.b + 30}" text-anchor="middle" fill="#64748b" font-size="10">team of ${s.teamSize}</text>`;
});
vel += `<line x1="${v.x(1) + v.iw / sprints.length / 2}" x2="${v.x(1) + v.iw / sprints.length / 2}" y1="${P.t}" y2="${H - P.b}" stroke="#dc2626" stroke-dasharray="5 4"/><text x="${v.x(1) + v.iw / sprints.length / 2 + 4}" y="${P.t + 10}" fill="#dc2626" font-size="10">2 members leave</text>`;
vel += legend([['Original plan', '#cbd5e1'], ['Committed (re-plan)', '#60a5fa'], ['Completed', '#1d4ed8']]) + '</svg>';
fs.writeFileSync(path.join(outDir, 'velocity.svg'), vel);

// Burndown charts.
for (const [key, label] of [['burndownS2', 'Sprint 2 burndown (team of 5)'], ['burndownS3', 'Sprint 3 burndown (team of 3, re-planned)']]) {
  const d = b[key];
  const days = d.ideal.map((_, i) => `D${i}`);
  const f = frame(label, Math.ceil(d.ideal[0] / 5) * 5, 5, days);
  const line = (arr, color, dash) => `<polyline fill="none" stroke="${color}" stroke-width="2.5" ${dash ? 'stroke-dasharray="5 4"' : ''} points="${arr.map((val, i) => `${f.x(i)},${f.y(val)}`).join(' ')}"/>` + arr.map((val, i) => (dash ? '' : `<circle cx="${f.x(i)}" cy="${f.y(val)}" r="3" fill="${color}"/>`)).join('');
  const svg = `${f.s}${line(d.ideal, '#94a3b8', true)}${line(d.actual, '#1d4ed8', false)}${legend([['Ideal', '#94a3b8', true], ['Remaining points', '#1d4ed8']])}<text x="${P.l}" y="${H - 6}" fill="#64748b" font-size="10">Working days (10-day sprint)</text></svg>`;
  fs.writeFileSync(path.join(outDir, `${key.replace('burndown', 'burndown-').toLowerCase()}.svg`), svg);
}
console.log('Written docs/agile/charts/velocity.svg, burndown-s2.svg, burndown-s3.svg');
