/* Alat pengembang: jepret beberapa momen pertarungan ke satu lembar. Dipakai lewat konsol saat `npm run dev`. */
window.sheet = (shots, cols = 3, cell = 640) => {
  const T = window.__tuah, H = cell * 9 / 16, out = document.createElement('canvas'), rows = Math.ceil(shots.length / cols); out.width = cols * cell; out.height = rows * H; const c = out.getContext('2d');
  const idle = { mx: 0, up: false, down: false, attack: false, attackHeld: false, jump: false, jumpHeld: false, dash: false, swap: false, ajian: 0 };
  const log = [];
  shots.forEach((s, i) => {
    T.enter(s.stage ?? 'gelanggang'); const w = T.w; w.started = true; w.events = []; w.read.add('x'); if (s.x) { w.p.x = s.x; w.p.y = w.floor(s.x); } w.arena = s.arena ?? { x0: w.p.x - 700, x1: w.p.x + 700 }; w.wave = 99; w.waveT = 1e9; w.pending = []; w.p.keris = s.k ?? 'kujang'; if (!w.keris.includes(w.p.keris)) w.keris.push(w.p.keris); w.p.energy = 100; w.p.hits7 = s.h7 ?? 0; w.ajian = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]); w.p.inv = 0;
    for (const f of s.foes ?? []) { w.spawn({ k: f[0], dx: f[1] }, w.p.x); const e = w.foes[w.foes.length - 1]; e.x = w.p.x + f[1]; e.y = w.floor(e.x) - (e.def.fly ? 170 : 0); e.st = f[2] ?? 'rest'; e.t = 0; e.cd = 1e3; e.face = f[1] > 0 ? -1 : 1; if (f[3]) Object.assign(e, f[3]); }
    s.prep?.(w); T.R.cam.x = w.p.x + 90; T.R.cam.y = 0; T.R.cam.z = 1; for (let k = 0; k < 20; k++) T.R.frame(w, 1 / 60, true, 1);
    const cmds = s.cmds ?? [], n = s.n ?? 20; let t = 0; for (let f = 0; f < n; f++) { for (let q = 0; q < 2; q++) { const cm = q ? undefined : cmds.find((x) => x[0] === f); w.step(1 / 120, { ...idle, ...(s.hold ?? {}), ...(cm ? cm[1] : {}) }); const ev = w.events; w.events = []; for (const e of ev) if (!['dialog', 'lore', 'clear', 'dead'].includes(e.type)) { T.R.event(e, w); if (s.log) log.push(`${f}:${e.type}`); } } t = f; T.R.frame(w, 1 / 60, true, 1); }
    c.drawImage(document.getElementById('scene'), (i % cols) * cell, Math.floor(i / cols) * H, cell, H); c.fillStyle = '#000'; c.fillRect((i % cols) * cell, Math.floor(i / cols) * H, 230, 22); c.fillStyle = '#fff'; c.font = '15px sans-serif'; c.fillText(s.name ?? `${i}`, (i % cols) * cell + 6, Math.floor(i / cols) * H + 16);
  });
  let o = document.getElementById('sheet'); if (!o) { o = document.createElement('div'); o.id = 'sheet'; o.style.cssText = 'position:fixed;inset:0;background:#222;z-index:99;display:grid;place-items:center'; document.body.append(o); } out.style.cssText = 'max-width:100vw;max-height:100vh'; o.replaceChildren(out); T.title(); return log;
};
