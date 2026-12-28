import { useCallback, useEffect, useRef, useState } from 'react';
import { collides, comboMultiplier, dailySeed, gradeFor, insertScore, isPerfectRing, makeEntity, missionDone, MISSIONS, mulberry32, pointsFor, ROUND_SECONDS, speedAt, type Entity, type RunStats, type ScoreEntry } from './lib/game';
import { setSound, sfx } from './lib/audio';

type Screen = 'home' | 'playing' | 'paused' | 'over';
interface Hud { score: number; time: number; streak: number; lives: number; shield: boolean; magnet: number; slowmo: number; popup: string }
interface Settings { sound: boolean; reducedMotion: boolean; colourBlind: boolean }
const seedBoard: ScoreEntry[] = [
  { name: 'NOVA', score: 18450, date: 'Arena', daily: false }, { name: 'PIXEL', score: 15200, date: 'Arena', daily: false },
  { name: 'JETLAG', score: 12750, date: 'Arena', daily: false }, { name: 'CLOUDY', score: 9800, date: 'Arena', daily: false },
  { name: 'ROOKIE', score: 6400, date: 'Arena', daily: false },
];
const load = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) as T : d; } catch { return d; } };
const shot = new URLSearchParams(location.search).get('shot');

export default function App() {
  const [screen, setScreen] = useState<Screen>(shot === 'game' || shot === 'combo' ? 'playing' : shot === 'over' ? 'over' : 'home');
  const [booth, setBooth] = useState(shot === 'booth');
  const [daily, setDaily] = useState(false);
  const [panel, setPanel] = useState<'none' | 'how' | 'missions' | 'board' | 'settings'>('none');
  const [settings, setSettings] = useState<Settings>(() => load('skyrush-settings', { sound: true, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches, colourBlind: false }));
  const [board, setBoard] = useState<ScoreEntry[]>(() => load('skyrush-board', seedBoard));
  const [doneMissions, setDoneMissions] = useState<string[]>(() => load('skyrush-missions', []));
  const [name, setName] = useState('YOU');
  const [saved, setSaved] = useState(false);
  const [final, setFinal] = useState<{ score: number; stats: RunStats }>({ score: shot === 'over' ? 16750 : 0, stats: { orbs: 31, rings: 7, perfectRings: 3, bugsHit: 1, bestCombo: 18, powerups: 3 } });
  const [hud, setHud] = useState<Hud>({ score: shot === 'combo' ? 12480 : shot === 'game' ? 6850 : 0, time: shot === 'combo' ? 23 : 41, streak: shot === 'combo' ? 18 : 7, lives: 3, shield: shot === 'combo', magnet: shot === 'combo' ? 6 : 0, slowmo: 0, popup: shot === 'combo' ? 'PERFECT RING +1600' : '' });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const g = useRef({ entities: [] as Entity[], px: 0, py: 0, tx: 0, ty: 0, t: 0, spawn: 0, id: 1, rng: mulberry32(1), score: 0, streak: 0, lives: 3, shield: false, magnet: 0, slowmo: 0, stats: { orbs: 0, rings: 0, perfectRings: 0, bugsHit: 0, bestCombo: 0, powerups: 0 } as RunStats, particles: [] as { x: number; y: number; vx: number; vy: number; life: number; c: string }[], popup: '', popupT: 0, keys: new Set<string>(), shake: 0 });
  const screenRef = useRef(screen); screenRef.current = screen;
  const settingsRef = useRef(settings); settingsRef.current = settings;

  useEffect(() => { setSound(settings.sound); localStorage.setItem('skyrush-settings', JSON.stringify(settings)); }, [settings]);

  const start = useCallback((isDaily: boolean) => {
    const s = g.current;
    Object.assign(s, { entities: [], px: 0, py: 0, tx: 0, ty: 0, t: 0, spawn: 0.4, id: 1, score: 0, streak: 0, lives: 3, shield: false, magnet: 0, slowmo: 0, particles: [], popup: '', shake: 0, stats: { orbs: 0, rings: 0, perfectRings: 0, bugsHit: 0, bestCombo: 0, powerups: 0 } });
    s.rng = mulberry32(isDaily ? dailySeed() : (Math.random() * 1e9) | 0);
    setDaily(isDaily); setSaved(false); setPanel('none'); setScreen('playing'); sfx.start();
  }, []);

  const finish = useCallback(() => {
    const s = g.current;
    setFinal({ score: s.score, stats: { ...s.stats } });
    const newly = MISSIONS.filter(m => missionDone(m, s.stats, s.score)).map(m => m.id);
    setDoneMissions(prev => { const next = [...new Set([...prev, ...newly])]; localStorage.setItem('skyrush-missions', JSON.stringify(next)); return next; });
    setScreen('over'); sfx.over();
  }, []);

  // ---- engine + renderer ----
  useEffect(() => {
    const cv = canvasRef.current!; const ctx = cv.getContext('2d')!;
    let raf = 0; let last = performance.now(); let hudT = 0;
    const demo = shot === 'game' || shot === 'combo';
    if (demo) { const r = mulberry32(99); g.current.entities = Array.from({ length: 16 }, (_, i) => { const e = makeEntity(i, r, 20); e.z = 0.12 + (i % 8) * 0.11; return e; }); g.current.px = 0.18; g.current.py = -0.1; }
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const dpr = Math.min(2, devicePixelRatio || 1);
      const W = cv.clientWidth, H = cv.clientHeight;
      if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const s = g.current; const cb = settingsRef.current.colourBlind;
      const sky = cb ? '#f59e0b' : '#38bdf8', hot = cb ? '#2563eb' : '#fbbf24', danger = cb ? '#7c3aed' : '#fb7185';
      if (screenRef.current === 'playing' && !demo) {
        const slow = s.slowmo > 0 ? 0.45 : 1;
        s.t += dt; s.magnet = Math.max(0, s.magnet - dt); s.slowmo = Math.max(0, s.slowmo - dt); s.popupT -= dt; s.shake = Math.max(0, s.shake - dt * 3);
        const k = s.keys, step = dt * 2.4;
        if (k.has('arrowleft') || k.has('a')) s.tx -= step; if (k.has('arrowright') || k.has('d')) s.tx += step;
        if (k.has('arrowup') || k.has('w')) s.ty -= step; if (k.has('arrowdown') || k.has('s')) s.ty += step;
        s.tx = Math.max(-1, Math.min(1, s.tx)); s.ty = Math.max(-0.85, Math.min(0.85, s.ty));
        s.px += (s.tx - s.px) * Math.min(1, dt * 10); s.py += (s.ty - s.py) * Math.min(1, dt * 10);
        s.spawn -= dt;
        if (s.spawn <= 0) { s.entities.push(makeEntity(s.id++, s.rng, s.t)); s.spawn = Math.max(0.34, 0.72 - s.t * 0.006) / speedAt(s.t); }
        const vz = dt * 0.42 * speedAt(s.t) * slow;
        for (const e of s.entities) {
          e.z -= vz;
          if (!e.taken && e.z <= 0.02) {
            e.taken = true;
            if (collides(e, s.px, s.py, s.magnet > 0)) {
              if (e.kind === 'bug') {
                s.stats.bugsHit++; s.streak = 0; s.shake = 1;
                if (s.shield) { s.shield = false; s.popup = 'SHIELD SAVED YOU'; } else { s.lives--; s.popup = 'BUG HIT — HULL ' + Math.max(0, s.lives); }
                s.popupT = 1.1; sfx.bug();
              } else if (e.kind === 'magnet' || e.kind === 'shield' || e.kind === 'slowmo') {
                s.stats.powerups++; if (e.kind === 'magnet') s.magnet = 8; if (e.kind === 'shield') s.shield = true; if (e.kind === 'slowmo') s.slowmo = 5;
                s.popup = e.kind.toUpperCase() + ' ONLINE'; s.popupT = 1.1; sfx.power();
              } else {
                const perfect = isPerfectRing(e, s.px, s.py);
                const pts = pointsFor(perfect ? 'perfectRing' : e.kind, s.streak);
                s.score += pts; s.streak++; s.stats.bestCombo = Math.max(s.stats.bestCombo, s.streak);
                if (e.kind === 'orb') { s.stats.orbs++; sfx.orb(s.streak); } else { s.stats.rings++; if (perfect) { s.stats.perfectRings++; sfx.perfect(); } else sfx.ring(); }
                s.popup = (perfect ? 'PERFECT RING +' : e.kind === 'ring' ? 'RING +' : '+') + pts; s.popupT = 0.9;
                for (let i = 0; i < 14; i++) s.particles.push({ x: W / 2 + s.px * W * 0.3, y: H * 0.72 + s.py * H * 0.2, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.7) * 260, life: 0.6, c: perfect ? hot : sky });
              }
            } else if (e.kind === 'orb' || e.kind === 'ring') { s.streak = 0; }
          }
        }
        s.entities = s.entities.filter(e => e.z > -0.08);
        hudT -= dt;
        if (hudT <= 0) { hudT = 0.1; setHud({ score: s.score, time: Math.max(0, Math.ceil(ROUND_SECONDS - s.t)), streak: s.streak, lives: s.lives, shield: s.shield, magnet: Math.ceil(s.magnet), slowmo: Math.ceil(s.slowmo), popup: s.popupT > 0 ? s.popup : '' }); }
        if (s.t >= ROUND_SECONDS || s.lives <= 0) finish();
      }
      // --- scene ---
      const tNow = settingsRef.current.reducedMotion ? 0 : now / 1000;
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#04101f'); grad.addColorStop(0.55, '#07263f'); grad.addColorStop(1, '#0a3a5c');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
      ctx.save(); if (s.shake > 0) ctx.translate((Math.random() - 0.5) * 10 * s.shake, (Math.random() - 0.5) * 8 * s.shake);
      for (let i = 0; i < 90; i++) { const x = ((i * 2654435761) % 1000) / 1000 * W, y = ((i * 40503) % 1000) / 1000 * H * 0.55; ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(tNow * 1.4 + i)); ctx.fillStyle = '#e0f2fe'; ctx.fillRect(x, y, 2, 2); }
      ctx.globalAlpha = 1;
      // stadium skyline, two parallax layers
      const skyline = (base: number, hMax: number, colour: string, off: number) => {
        ctx.fillStyle = colour;
        for (let i = -1; i < 14; i++) { const bw = W / 11, bh = hMax * (0.45 + 0.55 * Math.abs(Math.sin(i * 2.7 + off))); ctx.fillRect(i * bw + (tNow * off * 14) % bw - bw, base - bh, bw - 6, bh); }
      };
      skyline(H * 0.62, H * 0.34, '#082f49', 1); skyline(H * 0.66, H * 0.24, '#0c4a6e', 2);
      ctx.fillStyle = 'rgba(56,189,248,.16)'; ctx.beginPath(); ctx.ellipse(W / 2, H * 0.66, W * 0.52, H * 0.09, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(125,211,252,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(W / 2, H * 0.66, W * 0.52, H * 0.09, 0, 0, Math.PI * 2); ctx.stroke();
      // perspective runway
      ctx.strokeStyle = 'rgba(56,189,248,.35)'; ctx.lineWidth = 1.5;
      for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * W * 0.035, H * 0.66); ctx.lineTo(W / 2 + i * W * 0.17, H); ctx.stroke(); }
      for (let i = 0; i < 9; i++) { const p = ((i / 9 + (settingsRef.current.reducedMotion ? 0 : tNow * 0.55)) % 1); const y = H * 0.66 + p * p * H * 0.34; ctx.globalAlpha = 0.12 + p * 0.5; ctx.beginPath(); ctx.moveTo(W / 2 - W * (0.05 + p * 0.62), y); ctx.lineTo(W / 2 + W * (0.05 + p * 0.62), y); ctx.stroke(); }
      ctx.globalAlpha = 1;
      const project = (lane: number, height: number, z: number) => { const sc = 1 / (0.22 + Math.max(0, z)); return { x: W / 2 + lane * W * 0.34 * Math.min(1.15, sc * 0.5), y: H * 0.60 + height * H * 0.22 * Math.min(1.15, sc * 0.5) + Math.max(0, z) * H * 0.02, r: 34 * sc * 0.5 }; };
      const sorted = [...s.entities].sort((a, b) => b.z - a.z);
      for (const e of sorted) {
        if (e.taken && e.z < 0.02) continue;
        const p = project(e.lane, e.height, e.z); const r = Math.max(3, p.r);
        ctx.save(); ctx.translate(p.x, p.y);
        if (e.kind === 'orb') { ctx.shadowColor = hot; ctx.shadowBlur = 18; ctx.fillStyle = hot; ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff7ed'; ctx.beginPath(); ctx.arc(-r * 0.16, -r * 0.16, r * 0.2, 0, Math.PI * 2); ctx.fill(); }
        else if (e.kind === 'ring') { ctx.shadowColor = sky; ctx.shadowBlur = 16; ctx.strokeStyle = sky; ctx.lineWidth = Math.max(2, r * 0.16); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = 'rgba(224,242,254,.85)'; ctx.lineWidth = Math.max(1, r * 0.05); ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2); ctx.stroke(); }
        else if (e.kind === 'bug') { ctx.rotate(Math.sin(tNow * 6 + e.id) * 0.14); ctx.fillStyle = '#1f1025'; ctx.strokeStyle = danger; ctx.lineWidth = Math.max(2, r * 0.1); const b = r * 0.85; ctx.beginPath(); ctx.roundRect(-b, -b, b * 2, b * 2, r * 0.28); ctx.fill(); ctx.stroke(); ctx.fillStyle = danger; ctx.font = `700 ${Math.max(9, r * 0.8)}px ui-monospace, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('</>', 0, 1); }
        else { const c = e.kind === 'magnet' ? '#f472b6' : e.kind === 'shield' ? '#34d399' : '#a78bfa'; ctx.shadowColor = c; ctx.shadowBlur = 16; ctx.fillStyle = '#0b1e33'; ctx.strokeStyle = c; ctx.lineWidth = Math.max(2, r * 0.1); ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = c; ctx.font = `800 ${Math.max(9, r * 0.72)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e.kind === 'magnet' ? 'M' : e.kind === 'shield' ? 'S' : 'T', 0, 1); }
        ctx.restore();
      }
      // particles
      s.particles = s.particles.filter(p => p.life > 0);
      for (const p of s.particles) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
      // player drone
      if (screenRef.current === 'playing' || screenRef.current === 'paused' || demo) {
        const px = W / 2 + s.px * W * 0.30, py = H * 0.74 + s.py * H * 0.17 + Math.sin(tNow * 3.2) * 4;
        ctx.save(); ctx.translate(px, py); ctx.rotate((s.tx - s.px) * 0.5);
        ctx.shadowColor = sky; ctx.shadowBlur = 24;
        ctx.fillStyle = '#e8f6ff'; ctx.beginPath(); ctx.moveTo(0, -26); ctx.quadraticCurveTo(30, 8, 44, 22); ctx.lineTo(14, 16); ctx.lineTo(0, 26); ctx.lineTo(-14, 16); ctx.lineTo(-44, 22); ctx.quadraticCurveTo(-30, 8, 0, -26); ctx.fill();
        ctx.shadowBlur = 0; ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.ellipse(0, -4, 11, 15, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = hot; ctx.beginPath(); ctx.moveTo(-7, 24); ctx.lineTo(0, 40 + Math.sin(tNow * 22) * 7); ctx.lineTo(7, 24); ctx.fill();
        if (s.shield || shot === 'combo') { ctx.strokeStyle = 'rgba(52,211,153,.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 2, 52, 0, Math.PI * 2); ctx.stroke(); }
        ctx.restore();
      }
      ctx.restore();
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finish]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase(); g.current.keys.add(k);
      if (k === ' ' || k === 'enter') { if (screenRef.current === 'home') start(false); else if (screenRef.current === 'over') start(daily); }
      if (k === 'p' || k === 'escape') setScreen(sc => sc === 'playing' ? 'paused' : sc === 'paused' ? 'playing' : sc);
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    };
    const up = (e: KeyboardEvent) => g.current.keys.delete(e.key.toLowerCase());
    addEventListener('keydown', down); addEventListener('keyup', up);
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); };
  }, [start, daily]);

  const pointer = (e: React.PointerEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    g.current.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    g.current.ty = Math.max(-0.85, Math.min(0.85, ((e.clientY - r.top) / r.height) * 2 - 1.15));
  };
  const saveScore = () => {
    const entry = { name: (name.trim() || 'YOU').toUpperCase().slice(0, 10), score: final.score, date: new Date().toLocaleDateString(), daily };
    const next = insertScore(board, entry); setBoard(next); localStorage.setItem('skyrush-board', JSON.stringify(next)); setSaved(true); sfx.click();
  };
  const shareCard = () => {
    const c = document.createElement('canvas'); c.width = 1200; c.height = 630; const x = c.getContext('2d')!;
    const gr = x.createLinearGradient(0, 0, 1200, 630); gr.addColorStop(0, '#04101f'); gr.addColorStop(1, '#0a3a5c'); x.fillStyle = gr; x.fillRect(0, 0, 1200, 630);
    x.fillStyle = '#38bdf8'; x.font = '800 44px system-ui'; x.fillText('SKY RUSH — CLOUD9 FAN ARENA', 70, 110);
    x.fillStyle = '#fff'; x.font = '900 150px system-ui'; x.fillText(final.score.toLocaleString(), 70, 300);
    x.font = '600 40px system-ui'; x.fillStyle = '#bae6fd'; x.fillText(`${gradeFor(final.score)}  ·  Best combo ${final.stats.bestCombo}  ·  ${final.stats.rings} rings`, 70, 380);
    x.font = '500 32px system-ui'; x.fillText('60 seconds. One drone. Beat my score.', 70, 470);
    const a = document.createElement('a'); a.download = 'sky-rush-score.png'; a.href = c.toDataURL('image/png'); a.click();
  };
  const crowd = Math.min(100, hud.streak * 6 + (screen === 'playing' ? 18 : 0));
  const mult = comboMultiplier(hud.streak);

  return (
    <div className={`app ${booth ? 'booth' : ''} ${settings.colourBlind ? 'cb' : ''}`}>
      <header className="topbar">
        <div className="brand"><span className="logo" aria-hidden><svg viewBox="0 0 64 64"><path d="M14 42c-4 0-7-3-7-6.5C7 31 11 28 15 28.6 17 22 23 17 30.5 17c6 0 11 3.6 13.2 8.8C49 25 54 29.6 54 35.4 54 40.6 49.8 44 44.6 44H20" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"/><path d="M32 54l-4-9h8z" fill="#fbbf24"/></svg></span>
          <div><strong>SKY RUSH</strong><small>Cloud9 Fan Arena · Event Mini Game</small></div></div>
        <nav>
          <button onClick={() => setPanel(panel === 'how' ? 'none' : 'how')}>How to play</button>
          <button onClick={() => setPanel(panel === 'missions' ? 'none' : 'missions')}>Missions</button>
          <button onClick={() => setPanel(panel === 'board' ? 'none' : 'board')}>Leaderboard</button>
          <button onClick={() => setPanel(panel === 'settings' ? 'none' : 'settings')}>Settings</button>
          <button className={booth ? 'on' : ''} onClick={() => { setBooth(b => !b); if (!booth) document.documentElement.requestFullscreen?.().catch(() => {}); else document.exitFullscreen?.().catch(() => {}); }}>Booth mode</button>
        </nav>
      </header>

      <main className="stage" onPointerMove={screen === 'playing' ? pointer : undefined} onPointerDown={screen === 'playing' ? pointer : undefined}>
        <canvas ref={canvasRef} aria-label="Sky Rush game arena" />
        {(screen === 'playing' || screen === 'paused') && (
          <div className="hud">
            <div className="hud-left"><span className="hud-label">SCORE</span><strong>{hud.score.toLocaleString()}</strong><small>Combo {hud.streak} · x{mult}</small></div>
            <div className="hud-mid"><div className="timer" style={{ ['--p' as string]: `${(hud.time / ROUND_SECONDS) * 100}%` }}>{hud.time}</div>
              <div className="crowd"><span>CROWD</span><div><i style={{ width: crowd + '%' }} /></div></div></div>
            <div className="hud-right"><span className="hud-label">HULL</span><strong>{'◆'.repeat(Math.max(0, hud.lives))}<em>{'◆'.repeat(Math.max(0, 3 - hud.lives))}</em></strong>
              <small>{hud.shield ? 'Shield up · ' : ''}{hud.magnet ? `Magnet ${hud.magnet}s · ` : ''}{hud.slowmo ? `Slow-mo ${hud.slowmo}s` : daily ? 'Daily seed' : 'Free run'}</small></div>
            {hud.popup && <div className="popup" key={hud.popup + hud.score}>{hud.popup}</div>}
            <button className="pause-btn" onClick={() => setScreen(screen === 'playing' ? 'paused' : 'playing')} aria-label="Pause">{screen === 'paused' ? '▶' : '❚❚'}</button>
          </div>
        )}
        {screen === 'paused' && <div className="overlay"><div className="card slim"><h2>Paused</h2><p>Take a breath, pilot.</p><button className="cta" onClick={() => setScreen('playing')}>Resume</button><button className="ghost" onClick={() => setScreen('home')}>Quit to arena</button></div></div>}

        {screen === 'home' && (
          <div className="overlay home">
            <div className="hero">
              <p className="eyebrow">CLOUD9 × JETBRAINS · SKY'S THE LIMIT · CATEGORY 3</p>
              <h1>60 seconds.<br />One drone.<br /><span>Own the sky.</span></h1>
              <p className="sub">Pilot through the stadium skyline. Grab energy orbs, thread target rings for combo multipliers, dodge the bug blocks — and put your name on the arena board.</p>
              <div className="cta-row">
                <button className="cta big" onClick={() => start(false)}>▶ Play now</button>
                <button className="ghost big" onClick={() => start(true)}>Daily seed challenge</button>
              </div>
              <div className="legend">
                <span><i className="dot orb" /> Orb +100</span><span><i className="dot ring" /> Ring +250</span>
                <span><i className="dot bug" /> Bug −1 hull</span><span><i className="dot pow" /> Magnet · Shield · Slow-mo</span>
              </div>
              <p className="controls">Mouse / touch drag · WASD or arrow keys · P pauses · No sign-up, plays offline</p>
            </div>
            <aside className="side">
              <div className="card board-mini"><h3>Arena leaderboard</h3>
                {board.slice(0, 5).map((b, i) => <div className="row" key={i}><span className="rank">{i + 1}</span><span className="who">{b.name}{b.daily ? ' · daily' : ''}</span><strong>{b.score.toLocaleString()}</strong></div>)}
                <small>Local board on this device — perfect for booth queues.</small></div>
              {booth && <div className="card join"><h3>Play on your phone</h3><div className="qr" aria-hidden>{Array.from({ length: 121 }, (_, i) => <i key={i} className={(i * 37 + ((i / 11) | 0) * 17) % 5 < 2 ? 'f' : ''} />)}</div><small>Venue QR panel — pair this screen with the event QR code so fans join the queue.</small></div>}
            </aside>
          </div>
        )}

        {screen === 'over' && (
          <div className="overlay"><div className="card over">
            <p className="eyebrow">RUN COMPLETE</p>
            <h2>{final.score.toLocaleString()}</h2><p className="grade">{gradeFor(final.score)}</p>
            <div className="stats">
              <div><strong>{final.stats.orbs}</strong><span>Orbs</span></div><div><strong>{final.stats.rings}</strong><span>Rings</span></div>
              <div><strong>{final.stats.perfectRings}</strong><span>Perfect</span></div><div><strong>{final.stats.bestCombo}</strong><span>Best combo</span></div>
              <div><strong>{final.stats.bugsHit}</strong><span>Bug hits</span></div><div><strong>{final.stats.powerups}</strong><span>Power-ups</span></div>
            </div>
            {!saved ? <div className="save-row"><input value={name} maxLength={10} onChange={e => setName(e.target.value)} aria-label="Leaderboard name" /><button className="cta" onClick={saveScore}>Save to board</button></div>
              : <p className="saved">Saved to the arena board.</p>}
            <div className="board-mini">{board.slice(0, 5).map((b, i) => <div className="row" key={i}><span className="rank">{i + 1}</span><span className="who">{b.name}</span><strong>{b.score.toLocaleString()}</strong></div>)}</div>
            <div className="cta-row center"><button className="cta big" onClick={() => start(daily)}>↻ Run it back</button><button className="ghost big" onClick={shareCard}>Download score card</button><button className="ghost big" onClick={() => setScreen('home')}>Arena home</button></div>
          </div></div>
        )}

        {panel !== 'none' && screen !== 'playing' && (
          <div className="overlay dim" onClick={() => setPanel('none')}><div className="card panel" onClick={e => e.stopPropagation()}>
            <button className="close" onClick={() => setPanel('none')} aria-label="Close">✕</button>
            {panel === 'how' && <><h2>How to play</h2><ol className="how">
              <li><strong>Steer</strong> with mouse, touch drag, WASD or arrow keys.</li>
              <li><strong>Collect</strong> amber orbs (+100) and fly through sky rings (+250, perfect centre +400).</li>
              <li><strong>Chain</strong> pickups without missing to raise your combo multiplier up to x6.</li>
              <li><strong>Dodge</strong> bug blocks — each hit costs one hull. Three hits ends the run.</li>
              <li><strong>Grab power-ups:</strong> Magnet pulls orbs in, Shield absorbs one hit, Slow-mo bends time.</li>
              <li>You have <strong>60 seconds</strong>. Speed ramps up — the last 15 seconds separate legends.</li></ol></>}
            {panel === 'missions' && <><h2>Missions</h2>{MISSIONS.map(m => <div className="row" key={m.id}><span className={`check ${doneMissions.includes(m.id) ? 'done' : ''}`}>{doneMissions.includes(m.id) ? '✓' : ''}</span><span className="who">{m.label}</span><strong>{doneMissions.includes(m.id) ? 'Done' : 'Open'}</strong></div>)}<small>Missions persist on this device across runs.</small></>}
            {panel === 'board' && <><h2>Arena leaderboard</h2>{board.map((b, i) => <div className="row" key={i}><span className="rank">{i + 1}</span><span className="who">{b.name}{b.daily ? ' · daily seed' : ''}</span><strong>{b.score.toLocaleString()}</strong></div>)}<small>Stored locally — no account, no tracking. Daily-seed runs use the same course for everyone that day.</small></>}
            {panel === 'settings' && <><h2>Settings & access</h2>
              {([['sound', 'Sound effects'], ['reducedMotion', 'Reduced motion'], ['colourBlind', 'Colour-blind safe palette']] as const).map(([k, label]) => (
                <label className="toggle" key={k}><span>{label}</span><input type="checkbox" checked={settings[k]} onChange={e => setSettings(s => ({ ...s, [k]: e.target.checked }))} /></label>))}
              <small>Keyboard fully supported. Booth mode enlarges type and targets for event screens.</small></>}
          </div></div>
        )}
      </main>
      <footer><span>Sky Rush — original fan mini-game for Cloud9 × JetBrains: Sky's The Limit 2026 (Category 3).</span><span>React + TypeScript + canvas · Works offline · MIT</span></footer>
    </div>
  );
}
