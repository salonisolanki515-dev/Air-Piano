import { useEffect, useRef, useState, useCallback } from "react";

// ── Notes ─────────────────────────────────────────────────────────────────────
const WHITE_NOTES = [
  { note: "C3", freq: 130.81 }, { note: "D3", freq: 146.83 },
  { note: "E3", freq: 164.81 }, { note: "F3", freq: 174.61 },
  { note: "G3", freq: 196.00 }, { note: "A3", freq: 220.00 },
  { note: "B3", freq: 246.94 }, { note: "C4", freq: 261.63 },
  { note: "D4", freq: 293.66 }, { note: "E4", freq: 329.63 },
  { note: "F4", freq: 349.23 }, { note: "G4", freq: 392.00 },
  { note: "A4", freq: 440.00 }, { note: "B4", freq: 493.88 },
];
const BLACK_NOTES = [
  { note: "C#3", freq: 138.59, afterWhite: 0  },
  { note: "D#3", freq: 155.56, afterWhite: 1  },
  { note: "F#3", freq: 185.00, afterWhite: 3  },
  { note: "G#3", freq: 207.65, afterWhite: 4  },
  { note: "A#3", freq: 233.08, afterWhite: 5  },
  { note: "C#4", freq: 277.18, afterWhite: 7  },
  { note: "D#4", freq: 311.13, afterWhite: 8  },
  { note: "F#4", freq: 369.99, afterWhite: 10 },
  { note: "G#4", freq: 415.30, afterWhite: 11 },
  { note: "A#4", freq: 466.16, afterWhite: 12 },
];

// ── Songs (exact verified notes) ──────────────────────────────────────────────
const SONGS = {
  "Twinkle Twinkle": [
    "C3","C3","G3","G3","A3","A3","G3",
    "F3","F3","E3","E3","D3","D3","C3",
    "G3","G3","F3","F3","E3","E3","D3",
    "G3","G3","F3","F3","E3","E3","D3",
    "C3","C3","G3","G3","A3","A3","G3",
    "F3","F3","E3","E3","D3","D3","C3",
  ],
  "Happy Birthday": [
    "C3","C3","D3","C3","F3","E3",
    "C3","C3","D3","C3","G3","F3",
    "C3","C3","C4","A3","F3","E3","D3",
    "A#3","A#3","A3","F3","G3","F3",
  ],
  "Jingle Bells": [
    "E3","E3","E3","E3","E3","E3",
    "E3","G3","C3","D3","E3",
    "F3","F3","F3","F3","F3","E3","E3",
    "E3","D3","D3","E3","D3","G3",
  ],
  // Tum Hi Ho — Aashiqui 2 (exact C major scale mapping)
  "Tum Hi Ho": [
    "E3","E3","D3","C3",
    "E3","F3","G3","A3","G3","F3","E3","D3",
    "E3","F3","G3","E3","F3",
    "E3","F3","G3","E3","F3",
    "D3","F3","E3","D3","C3","D3","C3","D3",
    "E3","E3","D3","E3","G3","F3","E3","D3",
    "E3","F3","G3","A3","G3","F3","E3","D3",
  ],
  // Lag Ja Gale — Woh Kaun Thi (Lata Mangeshkar)
  "Lag Ja Gale": [
    "G3","G3","A3","G3","F3","E3","D3",
    "E3","F3","G3","A3","G3","F3","E3",
    "D3","E3","F3","G3","F3","E3","D3","C3",
    "C3","D3","E3","F3","G3","A3","G3",
    "G3","G3","A3","G3","F3","E3","D3",
    "E3","F3","G3","F3","E3","D3","C3",
  ],
};

const LYRICS = {
  "Twinkle Twinkle": [
    "Twin-","kle","twin-","kle","lit-","tle","star",
    "how","I","won-","der","what","you","are",
    "up","a-","bove","the","world","so","high",
    "like","a","dia-","mond","in","the","sky",
    "twin-","kle","twin-","kle","lit-","tle","star",
    "how","I","won-","der","what","you","are",
  ],
  "Happy Birthday": [
    "Hap-","py","birth-","day","to","you",
    "hap-","py","birth-","day","to","you",
    "hap-","py","birth-","day","dear","friend","","",
    "hap-","py","birth-","day","to","you",
  ],
  "Jingle Bells": [
    "Jin-","gle","bells","jin-","gle","bells",
    "jin-","gle","all","the","way",
    "oh","what","fun","it","is","to","ride",
    "a","one","horse","o-","pen","sleigh",
  ],
  "Tum Hi Ho": [
    "Hum","te-","re","bin",
    "ab","reh","na-","hi","sak-","te","","",
    "te-","re","bi-","na","ho",
    "ab","tum","hi","ho","",
    "kyun-","ki","tum","hi","ho","zin-","da-","gi",
    "ab","tum","hi","ho","","","","",
    "me-","ri","aash-","i-","qui","ab","tum","hi","ho","",
  ],
  "Lag Ja Gale": [
    "Lag","ja","ga-","le","ki","phir","ye",
    "ha-","sin","raat","ho","na","ho","",
    "shaa-","yad","phir","is","ja-","nam","mein","",
    "mu-","la-","qaat","ho","na","ho","",
    "lag","ja","ga-","le","ki","phir","ye",
    "raat","ho","na","ho","","","",
  ],
};

// ── Onboarding steps ──────────────────────────────────────────────────────────
const STEPS = [
  {
    title: "Camera allow karo",
    desc: "Browser camera permission maangega — Allow dabao. Tumhara camera data kabhi bahar nahi jaata.",
    icon: "📷",
  },
  {
    title: "Haath sahi jagah rakho",
    desc: "Camera se 40–60cm door raho. Haath ko screen ke beech wale hisse ke saamne rakho — piano zone wahan hai.",
    icon: "🖐",
  },
  {
    title: "Bajao!",
    desc: "Index finger ko kisi bhi key pe 0.3s hold karo — note bajega. Song Guide mein green key follow karo.",
    icon: "🎹",
  },
];

// ── Canvas constants ───────────────────────────────────────────────────────────
const CW        = 1280;
const CH        = 520;
const CAM_W     = 640;
const CAM_H     = 480;
const WK_COUNT  = 14;
const WK_W      = CW / WK_COUNT;
const PIANO_H   = 200;
const PIANO_Y   = 160;
const BK_W      = WK_W * 0.55;
const BK_H      = PIANO_H * 0.58;
const HOLD_MS   = 500;
const FINGERTIPS = [8, 12, 16, 20];
const NEON = ["#ff3cac","#784ba0","#2b86c5","#00f5d4","#f9c74f","#f3722c","#43aa8b"];

function keyColor(keyId) {
  return NEON[(+keyId.slice(1)) % NEON.length];
}

// ── Audio ─────────────────────────────────────────────────────────────────────
function playNote(audioCtx, freq, vol = 0.7) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  [[freq,"triangle",0.65,1.5],[freq*2,"sine",0.2,1.0]].forEach(([f,type,amp,dur]) => {
    const osc = audioCtx.createOscillator();
    const g   = audioCtx.createGain();
    osc.type  = type;
    osc.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(vol * amp, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g); g.connect(audioCtx.destination);
    osc.start(); osc.stop(t + dur);
  });
}

// ── Particles ─────────────────────────────────────────────────────────────────
function spawnParticles(list, x, y, color) {
  for (let i = 0; i < 14; i++) {
    const angle = (Math.PI * 2 * i) / 14;
    const speed = 2 + Math.random() * 3.5;
    list.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      life: 1, decay: 0.028 + Math.random() * 0.02,
      size: 3 + Math.random() * 3.5, color,
    });
  }
}

function drawParticles(list, ctx) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.x += p.vx; p.y += p.vy; p.vy += 0.1;
    p.life -= p.decay;
    if (p.life <= 0) { list.splice(i, 1); continue; }
    ctx.save();
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color; ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ── Piano draw ────────────────────────────────────────────────────────────────
function drawPiano(ctx, activeKeys, pressedKeys, guideKey) {
  ctx.fillStyle = "rgba(5,2,15,0.92)";
  ctx.beginPath();
  ctx.roundRect(0, PIANO_Y - 14, CW, PIANO_H + 28, [0,0,14,14]);
  ctx.fill();

  ctx.strokeStyle = "#784ba0";
  ctx.shadowColor = "#784ba0"; ctx.shadowBlur = 10;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, PIANO_Y - 14); ctx.lineTo(CW, PIANO_Y - 14);
  ctx.stroke(); ctx.shadowBlur = 0;

  WHITE_NOTES.forEach((n, i) => {
    const x  = i * WK_W;
    const id = `w${i}`;
    const isActive  = activeKeys.has(id);
    const isPressed = pressedKeys.has(id);
    const isGuide   = guideKey === id;
    const col = keyColor(id);

    if (isPressed)     { ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 20; }
    else if (isGuide)  { ctx.fillStyle = "rgba(0,245,212,0.55)"; ctx.shadowColor = "#00f5d4"; ctx.shadowBlur = 18; }
    else if (isActive) { ctx.fillStyle = "#fffbe6"; ctx.shadowColor = col; ctx.shadowBlur = 8; }
    else {
      ctx.shadowBlur = 0;
      const gr = ctx.createLinearGradient(x, PIANO_Y, x, PIANO_Y + PIANO_H);
      gr.addColorStop(0, "#e8e0f0"); gr.addColorStop(0.6, "#d0c8e0"); gr.addColorStop(1, "#b8b0cc");
      ctx.fillStyle = gr;
    }
    ctx.beginPath(); ctx.roundRect(x+1, PIANO_Y, WK_W-2, PIANO_H-4, [0,0,7,7]); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(120,75,160,0.4)"; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.roundRect(x+1, PIANO_Y, WK_W-2, PIANO_H-4, [0,0,7,7]); ctx.stroke();

    if (isActive || isPressed || isGuide) {
      ctx.fillStyle = isPressed ? col : isGuide ? "#00f5d4" : "rgba(200,150,255,0.5)";
      ctx.shadowColor = isPressed ? col : "#784ba0"; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.roundRect(x+5, PIANO_Y+PIANO_H-22, WK_W-12, 14, 4); ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.fillStyle = isPressed ? "#0a0015" : "rgba(100,80,140,0.65)";
    ctx.font = `bold ${Math.floor(WK_W*0.17)}px monospace`;
    ctx.textAlign = "center";
    ctx.fillText(n.note, x + WK_W/2, PIANO_Y + PIANO_H - 28);
  });

  BLACK_NOTES.forEach((n, i) => {
    const bx = (n.afterWhite+1)*WK_W - BK_W/2;
    const id = `b${i}`;
    const isActive  = activeKeys.has(id);
    const isPressed = pressedKeys.has(id);
    const isGuide   = guideKey === id;
    const col = keyColor(id);

    if (isPressed)     { ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 18; }
    else if (isGuide)  { ctx.fillStyle = "rgba(0,245,212,0.6)"; ctx.shadowColor = "#00f5d4"; ctx.shadowBlur = 14; }
    else if (isActive) { ctx.fillStyle = "#3d2c50"; ctx.shadowColor = col; ctx.shadowBlur = 8; }
    else {
      ctx.shadowBlur = 0;
      const gr = ctx.createLinearGradient(bx, PIANO_Y, bx, PIANO_Y+BK_H);
      gr.addColorStop(0,"#1a1228"); gr.addColorStop(0.6,"#0d0818"); gr.addColorStop(1,"#150e22");
      ctx.fillStyle = gr;
    }
    ctx.beginPath(); ctx.roundRect(bx, PIANO_Y, BK_W, BK_H, [0,0,5,5]); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = isPressed ? col : "rgba(120,75,160,0.5)"; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.roundRect(bx, PIANO_Y, BK_W, BK_H, [0,0,5,5]); ctx.stroke();

    ctx.fillStyle = isPressed ? "#fff" : "rgba(200,170,255,0.25)";
    ctx.font = `${Math.floor(BK_W*0.22)}px monospace`;
    ctx.textAlign = "center";
    ctx.fillText(n.note, bx + BK_W/2, PIANO_Y + BK_H - 8);
  });
}

// ── Key detection ─────────────────────────────────────────────────────────────
function getKeyAt(fx, fy) {
  if (fy < PIANO_Y || fy > PIANO_Y + PIANO_H || fx < 0 || fx > CW) return null;
  const relY = fy - PIANO_Y;
  if (relY < BK_H) {
    for (let i = 0; i < BLACK_NOTES.length; i++) {
      const bx = (BLACK_NOTES[i].afterWhite+1)*WK_W - BK_W/2;
      if (fx >= bx && fx <= bx + BK_W) return `b${i}`;
    }
  }
  const wi = Math.floor(fx / WK_W);
  if (wi >= 0 && wi < WK_COUNT) return `w${wi}`;
  return null;
}

function noteToKeyId(note) {
  const wi = WHITE_NOTES.findIndex(n => n.note === note);
  if (wi >= 0) return `w${wi}`;
  const bi = BLACK_NOTES.findIndex(n => n.note === note);
  if (bi >= 0) return `b${bi}`;
  return null;
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function App() {
  const videoRef    = useRef(null);
  const canvasRef   = useRef(null);
  const audioCtxRef = useRef(null);

  const skeletonRef    = useRef(null);
  const rawTips        = useRef(FINGERTIPS.map(() => ({ x:-200, y:-200 })));
  const smoothTips     = useRef(FINGERTIPS.map(() => ({ x:-200, y:-200 })));
  const particlesRef   = useRef([]);
  const prevKeysRef    = useRef(new Set());
  const lastPlayRef    = useRef({});
  const holdKeyRef     = useRef(null);
  const holdStartRef   = useRef(null);
  const holdTimerRef   = useRef(null);
  const activeKeysRef  = useRef(new Set());
  const pressedKeysRef = useRef(new Set());

  const modeRef         = useRef("play");
  const guideKeyRef     = useRef(null);
  const songStepRef     = useRef(0);
  const selectedSongRef = useRef("Twinkle Twinkle");
  const isRecordingRef  = useRef(false);
  const recordStartRef  = useRef(null);
  const volumeRef       = useRef(0.7);

  const [showOnboarding, setShowOnboarding] = useState(true);
  const [onboardStep,    setOnboardStep]    = useState(0);
  const [handDetected,   setHandDetected]   = useState(false);
  const [cameraReady,    setCameraReady]    = useState(false);
  const [mode,           setMode]           = useState("play");
  const [activeKeys,     setActiveKeys]     = useState(new Set());
  const [pressedKeys,    setPressedKeys]    = useState(new Set());
  const [lastNote,       setLastNote]       = useState("—");
  const [guideKey,       setGuideKey]       = useState(null);
  const [songStep,       setSongStep]       = useState(0);
  const [selectedSong,   setSelectedSong]   = useState("Twinkle Twinkle");
  const [recording,      setRecording]      = useState([]);
  const [isRecording,    setIsRecording]    = useState(false);
  const [isPlaying,      setIsPlaying]      = useState(false);
  const [volume,         setVolume]         = useState(0.7);
  const [handTooFar,     setHandTooFar]     = useState(false);

  const ensureAudio = useCallback(() => {
    if (!audioCtxRef.current)
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtxRef.current.state === "suspended")
      audioCtxRef.current.resume();
  }, []);

  const setModeBoth = (v) => { modeRef.current = v; setMode(v); };
  const setSongBoth = (v) => { selectedSongRef.current = v; setSelectedSong(v); };

  const flashKey = useCallback((keyId) => {
    pressedKeysRef.current.add(keyId);
    setPressedKeys(new Set(pressedKeysRef.current));
    setTimeout(() => {
      pressedKeysRef.current.delete(keyId);
      setPressedKeys(new Set(pressedKeysRef.current));
    }, 200);
  }, []);

  const triggerKey = useCallback((keyId) => {
    const isBlack = keyId.startsWith("b");
    const idx     = +keyId.slice(1);
    const noteObj = isBlack ? BLACK_NOTES[idx] : WHITE_NOTES[idx];
    if (!noteObj) return;

    playNote(audioCtxRef.current, noteObj.freq, volumeRef.current);
    setLastNote(noteObj.note);
    lastPlayRef.current[keyId] = Date.now();

    const px = isBlack ? (BLACK_NOTES[idx].afterWhite+1)*WK_W : idx*WK_W + WK_W/2;
    const py = PIANO_Y + (isBlack ? BK_H*0.5 : PIANO_H*0.55);
    spawnParticles(particlesRef.current, px, py, keyColor(keyId));

    if (isRecordingRef.current && recordStartRef.current !== null) {
      setRecording(prev => [...prev, {
        keyId, note: noteObj.note, freq: noteObj.freq,
        time: Date.now() - recordStartRef.current,
      }]);
    }

    if (modeRef.current === "song") {
      const notes = SONGS[selectedSongRef.current];
      const next  = (songStepRef.current + 1) % notes.length;
      songStepRef.current = next;
      setSongStep(next);
      const nextKey = noteToKeyId(notes[next]);
      guideKeyRef.current = nextKey;
      setGuideKey(nextKey);
    }

    flashKey(keyId);
  }, [flashKey]);

  useEffect(() => {
    if (mode !== "song") { guideKeyRef.current = null; setGuideKey(null); return; }
    const notes = SONGS[selectedSong];
    if (!notes) return;
    const k = noteToKeyId(notes[songStepRef.current]);
    guideKeyRef.current = k; setGuideKey(k);
  }, [mode, selectedSong]);

  // ── rAF loop ───────────────────────────────────────────────────────────────
  useEffect(() => {
    let raf;
    const canvas = canvasRef.current;
    const video  = videoRef.current;
    if (!canvas || !video) return;
    const ctx = canvas.getContext("2d");

    function loop() {
      ctx.save(); ctx.scale(-1, 1);
      if (video.readyState >= 2) ctx.drawImage(video, -CW, 0, CW, CH);
      else { ctx.fillStyle = "#05020f"; ctx.fillRect(-CW, 0, CW, CH); }
      ctx.restore();

      const vg = ctx.createRadialGradient(CW/2,CH/2,CH*0.2,CW/2,CH/2,CH*0.8);
      vg.addColorStop(0,"transparent"); vg.addColorStop(1,"rgba(5,2,15,0.5)");
      ctx.fillStyle = vg; ctx.fillRect(0,0,CW,CH);

      const lm = skeletonRef.current;
      if (lm) {
        const conn = window.HAND_CONNECTIONS || [];
        conn.forEach(([a,b]) => {
          const hue = (a*15) % 360;
          ctx.strokeStyle = `hsla(${hue},100%,70%,0.5)`;
          ctx.shadowColor = `hsla(${hue},100%,70%,0.8)`;
          ctx.shadowBlur = 5; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo((1-lm[a].x)*CW, lm[a].y*CH);
          ctx.lineTo((1-lm[b].x)*CW, lm[b].y*CH);
          ctx.stroke();
        });
        ctx.shadowBlur = 0;
        lm.forEach((pt,i) => {
          ctx.beginPath();
          ctx.arc((1-pt.x)*CW, pt.y*CH, i===8?6:4, 0, Math.PI*2);
          ctx.fillStyle = i===8?"#ff3cac":"rgba(255,220,80,0.8)";
          ctx.shadowColor = i===8?"#ff3cac":"#ffdc50";
          ctx.shadowBlur  = i===8?14:6;
          ctx.fill();
        });
        ctx.shadowBlur = 0;

        // Hand position guide — is haath ki size theek hai?
        const wristY = lm[0].y * CH;
        const indexTipY = lm[8].y * CH;
        const handSize = Math.abs(wristY - indexTipY);
        // Ideal hand size 80–160px on canvas
        if (handSize < 50) {
          ctx.fillStyle = "rgba(255,180,0,0.85)";
          ctx.font = "bold 16px monospace";
          ctx.textAlign = "center";
          ctx.fillText("Haath paas laao ↓", CW/2, 30);
        } else if (handSize > 220) {
          ctx.fillStyle = "rgba(255,180,0,0.85)";
          ctx.font = "bold 16px monospace";
          ctx.textAlign = "center";
          ctx.fillText("Haath thoda door karo ↑", CW/2, 30);
        }
      } else {
        // No hand — show guide arrow
        ctx.fillStyle = "rgba(120,75,160,0.7)";
        ctx.font = "bold 15px monospace";
        ctx.textAlign = "center";
        ctx.fillText("Haath camera ke saamne laao →", CW/2, 30);
      }

      drawPiano(ctx, activeKeysRef.current, pressedKeysRef.current, guideKeyRef.current);
      drawParticles(particlesRef.current, ctx);

      // Hold arc
      if (holdKeyRef.current && holdStartRef.current && modeRef.current !== "song") {
        const prog = Math.min((Date.now()-holdStartRef.current)/HOLD_MS, 1);
        const isB  = holdKeyRef.current.startsWith("b");
        const idx  = +holdKeyRef.current.slice(1);
        const kx   = isB ? (BLACK_NOTES[idx].afterWhite+1)*WK_W : idx*WK_W+WK_W/2;
        const ky   = PIANO_Y + (isB ? BK_H*0.5 : PIANO_H*0.5);
        const r    = isB ? 16 : 22;
        const col  = keyColor(holdKeyRef.current);

        ctx.beginPath(); ctx.arc(kx,ky,r,0,Math.PI*2);
        ctx.strokeStyle = "rgba(255,255,255,0.1)"; ctx.lineWidth = 4; ctx.stroke();
        ctx.beginPath(); ctx.arc(kx,ky,r,-Math.PI/2,-Math.PI/2+prog*Math.PI*2);
        ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 14;
        ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.stroke();
        ctx.shadowBlur = 0; ctx.lineCap = "butt";
        ctx.beginPath(); ctx.arc(kx,ky,4,0,Math.PI*2);
        ctx.fillStyle = col; ctx.fill();
      }

      // Cursors
      FINGERTIPS.forEach((_,i) => {
        smoothTips.current[i].x += (rawTips.current[i].x - smoothTips.current[i].x) * 0.2;
        smoothTips.current[i].y += (rawTips.current[i].y - smoothTips.current[i].y) * 0.2;
        const sp = smoothTips.current[i];
        if (rawTips.current[i].x < 0) return;
        if (modeRef.current === "song" && i !== 0) return;
        const inP = sp.y >= PIANO_Y && sp.y <= PIANO_Y+PIANO_H;
        const col = i===0?"#ff3cac":["#00f5d4","#f9c74f","#784ba0"][i-1];
        ctx.beginPath(); ctx.arc(sp.x,sp.y,20,0,Math.PI*2);
        ctx.strokeStyle = inP?`${col}55`:"rgba(255,60,60,0.2)";
        ctx.shadowColor = col; ctx.shadowBlur = inP?14:4; ctx.lineWidth = 3; ctx.stroke();
        ctx.beginPath(); ctx.arc(sp.x,sp.y,7,0,Math.PI*2);
        ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 12; ctx.fill();
        ctx.beginPath(); ctx.arc(sp.x,sp.y,3,0,Math.PI*2);
        ctx.fillStyle = "#fff"; ctx.shadowBlur = 0; ctx.fill(); ctx.shadowBlur = 0;
      });

      // Zone label
      ctx.strokeStyle = "rgba(232,201,122,0.15)";
      ctx.setLineDash([6,6]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0,PIANO_Y-18); ctx.lineTo(CW,PIANO_Y-18);
      ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "rgba(232,201,122,0.28)";
      ctx.font = "11px monospace"; ctx.textAlign = "left";
      ctx.fillText("▼  Piano Zone — Ungli yahan laao  ▼", 12, PIANO_Y-22);

      if (isRecordingRef.current) {
        ctx.beginPath(); ctx.arc(CW-28,24,9,0,Math.PI*2);
        ctx.fillStyle = `rgba(255,60,60,${0.6+0.4*Math.sin(Date.now()*0.008)})`;
        ctx.shadowColor = "#ff3c3c"; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        ctx.font = "bold 11px monospace"; ctx.textAlign = "right";
        ctx.fillText("REC", CW-42, 28);
      }

      raf = requestAnimationFrame(loop);
    }
    loop();
    return () => cancelAnimationFrame(raf);
  }, []);

  // ── MediaPipe ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!window.Hands || !window.Camera) return;
    const hands = new window.Hands({
    locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/${f}`,
    });
    hands.setOptions({
      maxNumHands: 1, modelComplexity: 1,
      minDetectionConfidence: 0.7, minTrackingConfidence: 0.7,
    });

    hands.onResults((results) => {
      if (!results.multiHandLandmarks?.length) {
        setHandDetected(false);
        skeletonRef.current = null;
        rawTips.current = FINGERTIPS.map(() => ({ x:-200, y:-200 }));
        clearTimeout(holdTimerRef.current);
        holdKeyRef.current = null; holdStartRef.current = null;
        activeKeysRef.current = new Set(); prevKeysRef.current = new Set();
        setActiveKeys(new Set()); return;
      }

      setHandDetected(true);
      const lm = results.multiHandLandmarks[0];
      skeletonRef.current = lm;
      const isSong = modeRef.current === "song";

      rawTips.current = FINGERTIPS.map(t => ({
        x: (1-lm[t].x)*CW, y: lm[t].y*CH,
      }));

      if (isSong) {
        const fx = (1-lm[8].x)*CW, fy = lm[8].y*CH;
        const hit = getKeyAt(fx, fy);
        const curr = new Set(hit ? [hit] : []);
        activeKeysRef.current = curr; setActiveKeys(new Set(curr));
        if (hit && !prevKeysRef.current.has(hit) && hit === guideKeyRef.current) {
          ensureAudio(); triggerKey(hit);
        }
        prevKeysRef.current = curr;
      } else {
        const curr = new Set();
        FINGERTIPS.forEach(t => {
          const k = getKeyAt((1-lm[t].x)*CW, lm[t].y*CH);
          if (k) curr.add(k);
        });
        activeKeysRef.current = curr; setActiveKeys(new Set(curr));

        const ix = (1-lm[8].x)*CW, iy = lm[8].y*CH;
        const pk = getKeyAt(ix, iy);
        if (pk !== holdKeyRef.current) {
          clearTimeout(holdTimerRef.current);
          holdKeyRef.current = null; holdStartRef.current = null;
          if (pk) {
            holdKeyRef.current = pk; holdStartRef.current = Date.now();
            holdTimerRef.current = setTimeout(() => {
              const k = holdKeyRef.current; if (!k) return;
              ensureAudio();
              const now = Date.now();
              if (!lastPlayRef.current[k] || now-lastPlayRef.current[k] > 300) triggerKey(k);
              holdKeyRef.current = null; holdStartRef.current = null; holdTimerRef.current = null;
            }, HOLD_MS);
          }
        }

        [12,16,20].forEach(t => {
          const k = getKeyAt((1-lm[t].x)*CW, lm[t].y*CH);
          if (k && !prevKeysRef.current.has(k)) {
            ensureAudio();
            const now = Date.now();
            if (!lastPlayRef.current[k] || now-lastPlayRef.current[k] > 300) triggerKey(k);
          }
        });
        prevKeysRef.current = curr;
      }
    });

    if (videoRef.current) {
      const cam = new window.Camera(videoRef.current, {
        onFrame: async () => { await hands.send({ image: videoRef.current }); },
        width: CAM_W, height: CAM_H,
      });
      cam.start().then(() => setCameraReady(true));
    }
  }, [ensureAudio, triggerKey]);

  // Controls
  const startRec = () => {
    setRecording([]); isRecordingRef.current = true; setIsRecording(true);
    recordStartRef.current = Date.now(); setModeBoth("record");
  };
  const stopRec = () => { isRecordingRef.current = false; setIsRecording(false); setModeBoth("play"); };
  const startPlayback = () => {
    if (!recording.length) return;
    setIsPlaying(true); ensureAudio();
    recording.forEach(({ freq, time }) =>
      setTimeout(() => playNote(audioCtxRef.current, freq, volumeRef.current), time)
    );
    setTimeout(() => setIsPlaying(false), (recording[recording.length-1]?.time||0) + 600);
  };
  const startSong = () => {
    songStepRef.current = 0; setSongStep(0); setModeBoth("song");
    const k = noteToKeyId(SONGS[selectedSongRef.current][0]);
    guideKeyRef.current = k; setGuideKey(k);
  };
  const stopSong = () => { setModeBoth("play"); guideKeyRef.current = null; setGuideKey(null); };

  const songNotes = SONGS[selectedSong] || [];
  const activeNote = [...activeKeys].map(k =>
    k.startsWith("b") ? BLACK_NOTES[+k.slice(1)]?.note : WHITE_NOTES[+k.slice(1)]?.note
  ).filter(Boolean).join(" + ");
  const guideNoteName = guideKey
    ? (guideKey.startsWith("b") ? BLACK_NOTES[+guideKey.slice(1)]?.note : WHITE_NOTES[+guideKey.slice(1)]?.note)
    : null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&family=DM+Mono:wght@400;500&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        html,body{background:#05020f;min-height:100vh;font-family:'DM Mono',monospace;overflow-x:hidden}
        .app{display:flex;flex-direction:column;align-items:center;min-height:100vh;padding:18px 0 28px;gap:12px;
          background:radial-gradient(ellipse 80% 40% at 50% 0%,rgba(120,75,160,0.18) 0%,transparent 60%),#05020f}
        h1{font-family:'Orbitron',monospace;font-size:2rem;font-weight:900;
          background:linear-gradient(90deg,#ff3cac,#784ba0,#2b86c5,#00f5d4);
          -webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;
          letter-spacing:.1em;filter:drop-shadow(0 0 20px rgba(120,75,160,0.5))}
        .sub{font-size:.6rem;color:rgba(200,170,255,0.38);letter-spacing:.3em;text-transform:uppercase}

        /* Onboarding overlay */
        .onboard-overlay{
          position:fixed;inset:0;z-index:100;
          background:rgba(5,2,15,0.95);
          display:flex;align-items:center;justify-content:center;
          backdrop-filter:blur(10px);
        }
        .onboard-card{
          width:520px;padding:40px;
          background:rgba(120,75,160,0.12);
          border:1px solid rgba(120,75,160,0.4);
          border-radius:20px;text-align:center;
        }
        .onboard-icon{font-size:3rem;margin-bottom:16px}
        .onboard-title{font-family:'Orbitron',monospace;font-size:1.3rem;color:#e8c97a;margin-bottom:12px;letter-spacing:.05em}
        .onboard-desc{font-size:.85rem;color:rgba(200,170,255,0.7);line-height:1.8;margin-bottom:28px}
        .onboard-dots{display:flex;justify-content:center;gap:8px;margin-bottom:24px}
        .onboard-dot{width:8px;height:8px;border-radius:50%;background:rgba(120,75,160,0.3);transition:all .3s}
        .onboard-dot.active{background:#784ba0;box-shadow:0 0 8px #784ba0}
        .onboard-btn{padding:12px 32px;border-radius:10px;border:none;cursor:pointer;
          font-family:'DM Mono',monospace;font-size:.85rem;font-weight:500;letter-spacing:.1em;
          background:linear-gradient(90deg,#ff3cac,#784ba0);color:#fff;
          box-shadow:0 0 20px rgba(120,75,160,0.4);transition:all .2s}
        .onboard-btn:hover{transform:scale(1.03);box-shadow:0 0 28px rgba(120,75,160,0.6)}

        .stage{position:relative;width:100%;max-width:${CW}px;aspect-ratio:${CW}/${CH};
          border-radius:14px;overflow:hidden;flex-shrink:0;
          box-shadow:0 0 0 1px rgba(120,75,160,0.3),0 0 40px rgba(120,75,160,0.18),0 30px 80px rgba(0,0,0,0.9);
          background:#05020f}
        .stage video{position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none}
        .stage canvas{position:absolute;inset:0;width:100%;height:100%}
        .badge{position:absolute;top:12px;left:12px;padding:4px 14px;border-radius:20px;
          font-size:.62rem;letter-spacing:.14em;text-transform:uppercase;
          backdrop-filter:blur(10px);background:rgba(5,2,15,0.7);pointer-events:none;z-index:10;transition:all .3s}
        .badge.on{color:#00f5d4;border:1px solid rgba(0,245,212,0.35);text-shadow:0 0 8px #00f5d4}
        .badge.off{color:rgba(200,170,255,0.35);border:1px solid rgba(200,170,255,0.15)}
        .mode-badge{position:absolute;top:12px;right:12px;padding:4px 13px;border-radius:20px;
          font-size:.62rem;letter-spacing:.12em;text-transform:uppercase;
          backdrop-filter:blur(10px);background:rgba(5,2,15,0.7);pointer-events:none;z-index:10}
        .mode-badge.play{color:#784ba0;border:1px solid rgba(120,75,160,0.4)}
        .mode-badge.song{color:#00f5d4;border:1px solid rgba(0,245,212,0.4)}
        .mode-badge.record{color:#ff5555;border:1px solid rgba(255,85,85,0.4)}

        .controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;
          padding:10px 18px;background:rgba(255,255,255,0.02);
          border:1px solid rgba(120,75,160,0.22);border-radius:12px;width:100%;max-width:${CW}px}
        .btn{padding:7px 16px;border-radius:8px;border:none;cursor:pointer;
          font-family:'DM Mono',monospace;font-size:.68rem;letter-spacing:.1em;font-weight:500;
          transition:all .2s;text-transform:uppercase}
        .btn-n{background:rgba(120,75,160,0.15);color:#b89edd;border:1px solid rgba(120,75,160,0.4)}
        .btn-n:hover{background:rgba(120,75,160,0.3)}
        .btn-r{background:rgba(255,60,60,0.12);color:#ff7070;border:1px solid rgba(255,60,60,0.4)}
        .btn-r:hover,.btn-r.act{background:rgba(255,60,60,0.28)}
        .btn-p{background:rgba(0,245,212,0.1);color:#00f5d4;border:1px solid rgba(0,245,212,0.35)}
        .btn-p:hover{background:rgba(0,245,212,0.2)}
        .btn-s{background:rgba(249,199,79,0.1);color:#f9c74f;border:1px solid rgba(249,199,79,0.35)}
        .btn-s:hover,.btn-s.act{background:rgba(249,199,79,0.2)}
        .btn:disabled{opacity:.3;cursor:not-allowed}
        .div{width:1px;height:28px;background:rgba(120,75,160,0.3);flex-shrink:0}
        select{padding:7px 12px;border-radius:8px;background:rgba(120,75,160,0.15);color:#b89edd;
          border:1px solid rgba(120,75,160,0.35);font-family:'DM Mono',monospace;font-size:.68rem;
          cursor:pointer;outline:none}
        select option{background:#150d28;color:#d4beff}

        /* Volume slider */
        .vol-wrap{display:flex;align-items:center;gap:8px;font-size:.62rem;color:rgba(200,170,255,0.5)}
        .vol-wrap input[type=range]{width:90px;accent-color:#784ba0}

        .status{display:flex;align-items:center;gap:18px;flex-wrap:wrap;justify-content:center;
          padding:7px 20px;background:rgba(255,255,255,0.02);
          border:1px solid rgba(120,75,160,0.18);border-radius:8px;
          font-size:.61rem;letter-spacing:.12em;color:rgba(200,170,255,0.35);text-transform:uppercase}
        .sd{width:5px;height:5px;border-radius:50%;background:rgba(200,170,255,0.2);flex-shrink:0}
        .sd.on{background:#00f5d4;box-shadow:0 0 7px #00f5d4}
        .sd.rec{background:#ff3c3c;box-shadow:0 0 7px #ff3c3c}

        .note-row{display:flex;align-items:center;gap:22px;flex-wrap:wrap;justify-content:center;
          font-size:.7rem;color:rgba(200,170,255,0.4);letter-spacing:.1em;min-height:22px}
        .note-row em{color:#ff3cac;font-style:normal;font-size:1.05rem;font-family:'Orbitron',monospace;text-shadow:0 0 10px #ff3cac}
        .note-row .pl{color:#00f5d4;font-size:1rem;font-family:'Orbitron',monospace;text-shadow:0 0 10px #00f5d4}
        .note-row .gd{color:#f9c74f;font-size:1rem;font-family:'Orbitron',monospace;text-shadow:0 0 10px #f9c74f}

        .prog-bar{display:flex;align-items:center;gap:10px;font-size:.6rem;color:rgba(249,199,79,0.5);letter-spacing:.12em;text-transform:uppercase}
        .prog-bar .bar{height:4px;border-radius:2px;background:rgba(249,199,79,0.15);width:180px;overflow:hidden}
        .prog-bar .fill{height:100%;border-radius:2px;background:linear-gradient(90deg,#f9c74f,#f3722c);box-shadow:0 0 8px rgba(249,199,79,0.5);transition:width .2s}

        .lyrics-panel{width:100%;max-width:${CW}px;padding:12px 20px;
          background:rgba(120,75,160,0.07);border:1px solid rgba(120,75,160,0.2);
          border-radius:12px;display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center}

        .hint{font-size:.55rem;color:rgba(200,170,255,0.16);letter-spacing:.1em;text-align:center;line-height:2;max-width:680px}
        .help-btn{background:transparent;border:none;cursor:pointer;font-size:.6rem;
          color:rgba(120,75,160,0.6);letter-spacing:.1em;text-decoration:underline;padding:0}
      `}</style>

      {/* ── Onboarding overlay ── */}
      {showOnboarding && (
        <div className="onboard-overlay" onClick={e => e.stopPropagation()}>
          <div className="onboard-card">
            <div className="onboard-icon">{STEPS[onboardStep].icon}</div>
            <div className="onboard-title">{STEPS[onboardStep].title}</div>
            <div className="onboard-desc">{STEPS[onboardStep].desc}</div>
            <div className="onboard-dots">
              {STEPS.map((_,i) => (
                <div key={i} className={`onboard-dot ${i===onboardStep?"active":""}`}/>
              ))}
            </div>
            <button className="onboard-btn" onClick={() => {
              if (onboardStep < STEPS.length - 1) {
                setOnboardStep(s => s + 1);
              } else {
                setShowOnboarding(false);
              }
            }}>
              {onboardStep < STEPS.length - 1 ? "Aage →" : "Shuru karo!"}
            </button>
          </div>
        </div>
      )}

      <div className="app" onClick={ensureAudio}>
        <h1>AIR PIANO</h1>
        <p className="sub">Neon · Hand Tracked · Chord + Hold · Song Guide</p>

        <div className="stage">
          <video ref={videoRef} autoPlay playsInline muted />
          <canvas ref={canvasRef} width={CW} height={CH} />
          <div className={`badge ${handDetected?"on":"off"}`}>
            {handDetected ? "✦ Hand Detected" : "⬡ Show your hand…"}
          </div>
          <div className={`mode-badge ${mode==="song"?"song":mode==="record"?"record":"play"}`}>
            {mode==="song"?"♪ Song Guide":mode==="record"?"⬤ Recording":"▶ Play"}
          </div>
        </div>

        <div className="controls">
          <button className={`btn btn-r ${isRecording?"act":""}`}
            onClick={() => isRecording ? stopRec() : startRec()}>
            {isRecording ? "⬛ Stop" : "⬤ Record"}
          </button>
          <button className="btn btn-p"
            disabled={!recording.length || isPlaying || isRecording}
            onClick={startPlayback}>
            {isPlaying ? "▶ Playing…" : `▶ Playback${recording.length?` (${recording.length})`:""}`}
          </button>
          <button className="btn btn-n" disabled={!recording.length}
            onClick={() => setRecording([])}>✕ Clear</button>
          <div className="div"/>
          <select value={selectedSong} onChange={e => setSongBoth(e.target.value)}>
            {Object.keys(SONGS).map(s => <option key={s}>{s}</option>)}
          </select>
          <button className={`btn btn-s ${mode==="song"?"act":""}`}
            onClick={() => mode==="song" ? stopSong() : startSong()}>
            {mode==="song" ? "✕ Stop Guide" : "♪ Song Guide"}
          </button>
          <div className="div"/>
          <div className="vol-wrap">
            <span>Vol</span>
            <input type="range" min="0" max="1" step="0.05" value={volume}
              onChange={e => { const v = +e.target.value; setVolume(v); volumeRef.current = v; }}/>
            <span>{Math.round(volume*100)}%</span>
          </div>
        </div>

        <div className="status">
          <div className={`sd ${cameraReady?"on":""}`}/><span>Camera</span>
          <div className={`sd ${handDetected?"on":""}`}/><span>Hand</span>
          <div className={`sd ${isRecording?"rec":"on"}`}/>
          <span>{mode==="song"?"Index finger · Guide key only":mode==="record"?"Recording":"Index: hold · Others: chord"}</span>
          <button className="help-btn" onClick={() => { setOnboardStep(0); setShowOnboarding(true); }}>
            ? Help
          </button>
        </div>

        <div className="note-row">
          {activeNote
            ? <><span>On:</span><em>{activeNote}</em></>
            : <span>Move fingers into piano zone</span>}
          <span>Last:</span><span className="pl">{lastNote}</span>
          {mode==="song" && guideNoteName &&
            <><span>Next:</span><span className="gd">{guideNoteName}</span></>}
        </div>

        {mode === "song" && (
          <div className="prog-bar">
            <span>Progress</span>
            <div className="bar">
              <div className="fill" style={{ width:`${(songStep/songNotes.length)*100}%` }}/>
            </div>
            <span>{songStep}/{songNotes.length}</span>
          </div>
        )}

        {mode === "song" && LYRICS[selectedSong] && (
          <div className="lyrics-panel">
            {LYRICS[selectedSong].map((word, i) => (
              <span key={i} style={{
                fontSize:    i===songStep?"1.1rem":"0.8rem",
                fontWeight:  i===songStep?"700":"400",
                color:       i<songStep?"rgba(200,170,255,0.25)":i===songStep?"#ff3cac":"rgba(200,170,255,0.55)",
                textShadow:  i===songStep?"0 0 12px #ff3cac":"none",
                transition:  "all 0.2s",
                padding:     i===songStep?"2px 8px":"0",
                background:  i===songStep?"rgba(255,60,172,0.1)":"transparent",
                borderRadius:"4px",
                fontFamily:  "'DM Mono',monospace",
              }}>
                {word||"\u00A0"}
              </span>
            ))}
          </div>
        )}

        <div className="hint">
          Normal: index finger pe {HOLD_MS}ms hold — arc dikhega phir bajega · Baki 3 ungliya instant chord<br/>
          Song Guide: green key follow karo · Lyrics highlight honge · Volume slider se awaaz adjust karo
        </div>
      </div>
    </>
  );
}