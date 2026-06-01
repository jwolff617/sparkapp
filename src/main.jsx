import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";

const STORAGE_KEY = "spark_return_to_center_v2";

const STARTER_STATE = {
  x: 0,
  y: 58,
  history: [],
  currentFeeling: "",
  customFeeling: "",
  currentAction: "",
};

const ZONES = [
  { min: -100, max: -72, name: "Zombie", subtitle: "routine without presence", color: "#94a3b8" },
  { min: -72, max: -38, name: "Tools", subtitle: "systems, screens, money, tasks", color: "#60a5fa" },
  { min: -38, max: -12, name: "Body", subtitle: "sensation, hunger, movement", color: "#34d399" },
  { min: -12, max: 12, name: "Life / Star", subtitle: "body and soul together", color: "#fde047" },
  { min: 12, max: 38, name: "Soul", subtitle: "meaning, memory, feeling", color: "#c084fc" },
  { min: 38, max: 72, name: "Actualization", subtitle: "understanding, love, vision", color: "#f0abfc" },
  { min: 72, max: 100, name: "Ghost", subtitle: "understanding without body", color: "#a78bfa" },
];

const FEELINGS = [
  { word: "scrolling", x: -72, y: 34 },
  { word: "productive", x: -52, y: 62 },
  { word: "restless", x: -30, y: 55 },
  { word: "hungry", x: -26, y: 42 },
  { word: "alive", x: 0, y: 84 },
  { word: "peaceful", x: 0, y: 78 },
  { word: "lonely", x: 24, y: 36 },
  { word: "inspired", x: 42, y: 76 },
  { word: "overthinking", x: 58, y: 38 },
  { word: "spiritual", x: 62, y: 66 },
  { word: "ghosty", x: 82, y: 26 },
  { word: "stuck", x: 0, y: 14 },
];

const ACTIONS = {
  farLeft: [
    "Put the screen down and look at something living for 60 seconds.",
    "Take one slow walk without optimizing anything.",
    "Text someone with no agenda: thinking of you.",
    "Stop tracking. Do one thing only because it feels good.",
  ],
  bodyLeft: [
    "Breathe, stretch, and ask: what is this sensation trying to tell me?",
    "Eat, shower, walk, or rest before making meaning out of this.",
    "Move your body for one song, then check again.",
  ],
  center: [
    "Do not analyze it. Stay with the feeling for 10 minutes.",
    "Protect this. One simple action, no performance.",
    "Share warmth with one person while you are still here.",
  ],
  soulRight: [
    "Turn the idea into one physical action: write, clean, call, build.",
    "Name the feeling in your body, not the theory in your head.",
    "Make the smallest visible version of the insight.",
  ],
  farRight: [
    "Return to body: water, food, shower, floor, sunlight.",
    "Touch something real and describe it without metaphor.",
    "Do one ordinary task slowly. Let meaning become matter.",
  ],
  lowY: [
    "Start with movement. Stand up. Drink water. Step outside.",
    "Make the next action stupidly small: one dish, one sentence, one text.",
    "Do not solve life from the floor. Change state first.",
  ],
  highY: [
    "Ground the electricity. Write one line. Save the rest for later.",
    "Do not chase the peak. Let the Spark breathe.",
    "Eat, slow down, and make one calm choice.",
  ],
};

function clamp(n, min = -100, max = 100) {
  return Math.max(min, Math.min(max, n));
}

function clampY(n) {
  return Math.max(0, Math.min(100, n));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...STARTER_STATE, ...JSON.parse(raw) } : STARTER_STATE;
  } catch {
    return STARTER_STATE;
  }
}

function zoneFor(x) {
  return ZONES.find((z) => x >= z.min && x <= z.max) || ZONES[3];
}

function alivenessName(y) {
  if (y >= 82) return "flowing";
  if (y >= 60) return "awake";
  if (y >= 38) return "moving";
  if (y >= 18) return "dim";
  return "stuck";
}

function pickAction(x, y, historyLength) {
  let bucket = "center";
  if (y < 28) bucket = "lowY";
  else if (y > 86) bucket = "highY";
  else if (x < -45) bucket = "farLeft";
  else if (x < -12) bucket = "bodyLeft";
  else if (x > 45) bucket = "farRight";
  else if (x > 12) bucket = "soulRight";

  const list = ACTIONS[bucket];
  return list[historyLength % list.length];
}

function movementTowardCenter(x, y) {
  let nextX = x;

  if (Math.abs(x) <= 18) nextX = 0;
  else if (x > 0) nextX = x - 18;
  else if (x < 0) nextX = x + 18;

  let nextY = y;
  if (y < 72) nextY = Math.min(72, y + 18);
  else if (y > 84) nextY = Math.max(84, y - 10);

  return { nextX, nextY };
}

function App() {
  const [state, setState] = useState(loadState);
  const [mode, setMode] = useState("checkin");
  const [reflection, setReflection] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const zone = zoneFor(state.x);
  const aliveness = alivenessName(state.y);
  const distanceFromStar = Math.round(Math.abs(state.x));
  const atStar = distanceFromStar === 0 && state.y >= 72 && state.y <= 84;
  const action = state.currentAction || pickAction(state.x, state.y, state.history.length);

  const insight = useMemo(() => {
    if (state.y < 28) return "Your Spark is not in the wrong place. It is low on movement. Change state before solving life.";
    if (state.x < -45) return "You are left of center: tools, screens, systems, routine. The medicine is presence.";
    if (state.x > 45) return "You are right of center: meaning, theory, spirit. The medicine is body.";
    if (atStar) return "You are at the Star. Do not chase more. Stay, breathe, and let life be enough.";
    if (Math.abs(state.x) <= 12 && state.y >= 60) return "You are near the Star. One small real action can bring you home.";
    return "Health is rhythm: drift, notice, return.";
  }, [state.x, state.y, atStar]);

  function chooseFeeling(f) {
    setState((prev) => ({
      ...prev,
      x: f.x,
      y: f.y,
      currentFeeling: f.word,
      customFeeling: "",
      currentAction: pickAction(f.x, f.y, prev.history.length),
    }));
    setMode("door");
  }

  function useCustomFeeling() {
    const text = state.customFeeling.trim() || "unnamed";
    setState((prev) => ({
      ...prev,
      currentFeeling: text,
      currentAction: pickAction(prev.x, prev.y, prev.history.length),
    }));
    setMode("map");
  }

  function nudge(axis, amount) {
    setState((prev) => ({
      ...prev,
      [axis]: axis === "x" ? clamp(prev[axis] + amount) : clampY(prev[axis] + amount),
      currentAction: "",
    }));
  }

  function openDoor() {
    const move = movementTowardCenter(state.x, state.y);
    const before = { x: state.x, y: state.y, zone: zone.name };
    const afterX = clamp(move.nextX);
    const afterY = clampY(move.nextY);

    const entry = {
      id: Date.now(),
      date: new Date().toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }),
      feeling: state.currentFeeling || "human",
      action,
      before,
      after: { x: afterX, y: afterY, zone: zoneFor(afterX).name },
      helped: null,
      reflection: "",
    };

    setState((prev) => ({
      ...prev,
      x: afterX,
      y: afterY,
      history: [entry, ...prev.history].slice(0, 40),
      currentAction: "",
    }));

    setMode("after");
  }

  function markHelped(helped) {
    setState((prev) => ({
      ...prev,
      y: clampY(prev.y + (helped ? 8 : -4)),
      history: prev.history.map((h, i) =>
        i === 0 ? { ...h, helped, reflection: reflection.trim() } : h
      ),
    }));
    setReflection("");
    setMode("checkin");
  }

  function resetApp() {
    if (window.confirm("Reset Spark memory?")) {
      localStorage.removeItem(STORAGE_KEY);
      setState(STARTER_STATE);
      setMode("checkin");
    }
  }

  return (
    <div style={styles.app}>
      <style>{css}</style>
      <main style={styles.shell}>
        <section style={styles.leftPanel}>
          <div style={styles.topRow}>
            <div>
              <div style={styles.kicker}>SPARK</div>
              <h1 style={styles.title}>Return to center.</h1>
            </div>
            <button onClick={resetApp} style={styles.reset}>Reset</button>
          </div>

          <div style={styles.sparkStage}>
            <div style={styles.heaven}>★</div>
            <div style={styles.axisLabelLeft}>Zombie</div>
            <div style={styles.axisLabelRight}>Ghost</div>
            <div style={styles.axisLine} />
            <div style={styles.centerLine} />

            <div
              className="spark"
              style={{
                left: `calc(50% + ${state.x * 1.42}px)`,
                bottom: `${70 + state.y * 2.45}px`,
                width: 74 + state.y * 0.55,
                height: 74 + state.y * 0.55,
                background: `radial-gradient(circle at 35% 25%, #fff, ${zone.color} 34%, #4c1d95 100%)`,
                boxShadow: `0 0 ${24 + state.y}px ${zone.color}88`,
              }}
            >
              <span className="eye left" />
              <span className="eye right" />
              <span className="mouth" />
            </div>

            <div style={styles.nodeRow}>
              {ZONES.map((z) => (
                <div key={z.name} style={styles.nodeWrap}>
                  <div style={{ ...styles.node, background: z.color }} />
                  <small>{z.name.split(" /")[0]}</small>
                </div>
              ))}
            </div>
          </div>

          <div style={styles.statusCard}>
            <div style={styles.statusBox}>
              <div style={styles.statusLabel}>Position</div>
              <strong>{zone.name}</strong>
              <p>{zone.subtitle}</p>
            </div>
            <div style={styles.statusBox}>
              <div style={styles.statusLabel}>Movement</div>
              <strong>{aliveness}</strong>
              <p>{state.y}/100 aliveness</p>
            </div>
            <div style={styles.statusBox}>
              <div style={styles.statusLabel}>Distance</div>
              <strong>{atStar ? "★" : distanceFromStar}</strong>
              <p>{atStar ? "at Star" : "from Star"}</p>
            </div>
          </div>
        </section>

        <section style={styles.rightPanel}>
          {mode === "checkin" && (
            <div className="fade">
              <div style={styles.kickerDark}>CHECK IN</div>
              <h2 style={styles.sectionTitle}>Where is your Spark?</h2>
              <p style={styles.copy}>Pick a state. Spark is not trying to max out. It is trying to notice drift and return.</p>

              <div style={styles.feelingGrid}>
                {FEELINGS.map((f) => (
                  <button key={f.word} onClick={() => chooseFeeling(f)} style={styles.feelingBtn}>
                    {f.word}
                  </button>
                ))}
              </div>

              <div style={styles.manualBox}>
                <label style={styles.label}>Or map it manually</label>
                <input
                  style={styles.input}
                  placeholder="name the feeling..."
                  value={state.customFeeling}
                  onChange={(e) => setState((p) => ({ ...p, customFeeling: e.target.value }))}
                />
                <button style={styles.secondary} onClick={useCustomFeeling}>Open map controls</button>
              </div>
            </div>
          )}

          {mode === "map" && (
            <div className="fade">
              <button style={styles.back} onClick={() => setMode("checkin")}>← back</button>
              <div style={styles.kickerDark}>MAP YOURSELF</div>
              <h2 style={styles.sectionTitle}>Adjust the drift.</h2>
              <p style={styles.copy}>Left is tools/body/society. Right is soul/meaning/transcendence. Up is movement. Down is stuck.</p>

              <div style={styles.controlGrid}>
                <button onClick={() => nudge("x", -15)} style={styles.control}>← more left</button>
                <button onClick={() => nudge("y", 12)} style={styles.control}>↑ more alive</button>
                <button onClick={() => nudge("x", 15)} style={styles.control}>more right →</button>
                <button onClick={() => nudge("y", -12)} style={styles.control}>↓ more stuck</button>
              </div>

              <button onClick={() => setMode("door")} style={styles.primary}>Use this position</button>
            </div>
          )}

          {mode === "door" && (
            <div className="fade">
              <button style={styles.back} onClick={() => setMode("checkin")}>← back</button>
              <div style={styles.kickerDark}>THE DOOR</div>
              <h2 style={styles.sectionTitle}>Come back to the middle.</h2>
              <div style={styles.insight}>{insight}</div>

              <div style={styles.actionCard}>
                <div style={styles.actionIcon}>🚪</div>
                <div>
                  <div style={styles.label}>Small real-world action</div>
                  <h3>{action}</h3>
                </div>
              </div>

              <textarea
                style={styles.textarea}
                value={state.currentAction}
                onChange={(e) => setState((p) => ({ ...p, currentAction: e.target.value }))}
                placeholder={action}
              />

              <button onClick={openDoor} style={styles.door}>Open the Door</button>
              <p style={styles.tiny}>Do it in real life. Spark will move toward center after the action.</p>
            </div>
          )}

          {mode === "after" && (
            <div className="fade">
              <div style={styles.kickerDark}>AFTER</div>
              <h2 style={styles.sectionTitle}>Did that return you?</h2>

              {state.history[0] && (
                <div style={styles.actionCard}>
                  <div style={styles.actionIcon}>★</div>
                  <div>
                    <div style={styles.label}>{state.history[0].before.zone} → {state.history[0].after.zone}</div>
                    <h3>{state.history[0].action}</h3>
                  </div>
                </div>
              )}

              <textarea
                style={styles.textarea}
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="optional: what changed in your body, mind, or soul?"
              />

              <div style={styles.twoBtns}>
                <button style={styles.primary} onClick={() => markHelped(true)}>Yes, closer</button>
                <button style={styles.secondary} onClick={() => markHelped(false)}>No, still off</button>
              </div>
            </div>
          )}

          <div style={styles.memory}>
            <h3>Spark memory</h3>
            {state.history.length === 0 ? (
              <p style={styles.copy}>No returns yet. Open one door.</p>
            ) : (
              state.history.slice(0, 6).map((h) => (
                <div key={h.id} style={styles.memItem}>
                  <div style={styles.memTop}>
                    <strong>{h.feeling}</strong>
                    <small>{h.date}</small>
                  </div>
                  <p>{h.action}</p>
                  <small>{h.before.zone} → {h.after.zone}{h.helped === true ? " · helped" : h.helped === false ? " · did not help" : ""}</small>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

const styles = {
  app: { minHeight: "100vh", background: "radial-gradient(circle at top, #1e1b4b, #09090f 60%)", color: "white", padding: 18, fontFamily: "Inter, system-ui, Arial" },
  shell: { maxWidth: 1180, margin: "0 auto", minHeight: "calc(100vh - 36px)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 },
  leftPanel: { borderRadius: 32, padding: 24, background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.12)", boxShadow: "0 30px 80px rgba(0,0,0,.35)" },
  rightPanel: { borderRadius: 32, padding: 24, background: "#f7ecd3", color: "#171717", boxShadow: "0 30px 80px rgba(0,0,0,.35)", overflow: "auto" },
  topRow: { display: "flex", justifyContent: "space-between", alignItems: "flex-start" },
  kicker: { letterSpacing: 5, fontSize: 12, color: "rgba(255,255,255,.48)", fontWeight: 900 },
  kickerDark: { letterSpacing: 4, fontSize: 12, color: "rgba(0,0,0,.45)", fontWeight: 950 },
  title: { fontSize: 38, margin: "6px 0 0", lineHeight: 1 },
  reset: { border: "1px solid rgba(255,255,255,.15)", background: "rgba(255,255,255,.08)", color: "white", borderRadius: 999, padding: "10px 14px", cursor: "pointer" },
  sparkStage: { height: 510, position: "relative", marginTop: 18, borderRadius: 28, background: "linear-gradient(180deg, rgba(255,255,255,.06), rgba(255,255,255,.02))", overflow: "hidden", border: "1px solid rgba(255,255,255,.08)" },
  heaven: { position: "absolute", top: 30, left: "50%", transform: "translateX(-50%)", color: "#fde047", fontSize: 34, textShadow: "0 0 25px #fde047" },
  axisLine: { position: "absolute", left: 48, right: 48, bottom: 190, height: 2, background: "rgba(255,255,255,.28)" },
  centerLine: { position: "absolute", top: 70, bottom: 132, left: "50%", width: 2, background: "linear-gradient(#fde047, rgba(253,224,71,.08))" },
  axisLabelLeft: { position: "absolute", left: 20, bottom: 202, color: "rgba(255,255,255,.5)", fontStyle: "italic" },
  axisLabelRight: { position: "absolute", right: 20, bottom: 202, color: "rgba(255,255,255,.5)", fontStyle: "italic" },
  nodeRow: { position: "absolute", left: 32, right: 32, bottom: 24, display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, textAlign: "center", color: "rgba(255,255,255,.58)" },
  nodeWrap: { display: "flex", flexDirection: "column", alignItems: "center", gap: 6 },
  node: { width: 10, height: 10, borderRadius: 999 },
  statusCard: { marginTop: 14, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 },
  statusBox: { borderRadius: 20, padding: 14, background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.08)" },
  statusLabel: { fontSize: 11, textTransform: "uppercase", letterSpacing: 2, color: "rgba(255,255,255,.45)", marginBottom: 5 },
  sectionTitle: { fontSize: 40, lineHeight: 1, margin: "8px 0", letterSpacing: -1.4 },
  copy: { color: "rgba(0,0,0,.58)", lineHeight: 1.5 },
  feelingGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 18 },
  feelingBtn: { border: 0, background: "white", borderRadius: 999, padding: "13px 12px", cursor: "pointer", boxShadow: "0 8px 22px rgba(0,0,0,.07)", fontWeight: 800 },
  manualBox: { marginTop: 18, borderRadius: 24, background: "rgba(255,255,255,.58)", padding: 16, border: "1px solid rgba(0,0,0,.06)" },
  label: { display: "block", color: "rgba(0,0,0,.48)", textTransform: "uppercase", letterSpacing: 1.5, fontSize: 12, fontWeight: 950, marginBottom: 8 },
  input: { width: "100%", boxSizing: "border-box", border: "1px solid rgba(0,0,0,.1)", borderRadius: 16, padding: 13, fontSize: 16, marginBottom: 12 },
  primary: { border: 0, background: "#171717", color: "white", borderRadius: 999, padding: "14px 18px", fontWeight: 950, cursor: "pointer" },
  secondary: { border: "1px solid rgba(0,0,0,.12)", background: "white", color: "#171717", borderRadius: 999, padding: "14px 18px", fontWeight: 950, cursor: "pointer" },
  back: { border: 0, background: "transparent", fontWeight: 900, color: "rgba(0,0,0,.55)", marginBottom: 12, cursor: "pointer" },
  controlGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, margin: "20px 0" },
  control: { border: 0, background: "white", borderRadius: 18, padding: 16, fontWeight: 900, cursor: "pointer" },
  insight: { background: "rgba(0,0,0,.06)", borderRadius: 20, padding: 16, lineHeight: 1.45, margin: "18px 0" },
  actionCard: { background: "white", borderRadius: 26, padding: 18, display: "flex", gap: 15, alignItems: "center", boxShadow: "0 12px 40px rgba(0,0,0,.08)", margin: "16px 0" },
  actionIcon: { width: 56, height: 56, borderRadius: 18, background: "#171717", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, flex: "0 0 auto" },
  textarea: { width: "100%", boxSizing: "border-box", minHeight: 98, border: "1px solid rgba(0,0,0,.1)", borderRadius: 18, padding: 14, fontSize: 16, fontFamily: "inherit", resize: "vertical" },
  door: { width: "100%", marginTop: 12, border: 0, background: "#171717", color: "white", borderRadius: 28, padding: 20, fontSize: 20, fontWeight: 950, cursor: "pointer", boxShadow: "0 16px 40px rgba(0,0,0,.18)" },
  tiny: { textAlign: "center", color: "rgba(0,0,0,.45)", fontSize: 13 },
  twoBtns: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 },
  memory: { marginTop: 24, borderTop: "1px solid rgba(0,0,0,.08)", paddingTop: 16 },
  memItem: { background: "rgba(255,255,255,.62)", borderRadius: 18, padding: 13, marginBottom: 10 },
  memTop: { display: "flex", justifyContent: "space-between", gap: 8 },
};

const css = `
  button { font-family: inherit; transition: transform .12s ease, filter .12s ease; }
  button:hover { transform: translateY(-1px); filter: brightness(1.02); }
  button:active { transform: translateY(1px) scale(.99); }
  .fade { animation: fade .25s ease both; }
  @keyframes fade { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  .spark { position: absolute; transform: translate(-50%, 50%); border-radius: 50%; transition: all .55s cubic-bezier(.2,.8,.2,1); animation: breathe 4.8s ease-in-out infinite; }
  .spark::before { content: ''; position: absolute; inset: -18%; border-radius: 48% 52% 50% 50%; border: 1px solid rgba(255,255,255,.22); animation: spin 12s linear infinite; }
  .spark::after { content: ''; position: absolute; inset: -32%; border-radius: 52% 48% 50% 50%; border: 1px solid rgba(255,255,255,.12); animation: spin 18s linear infinite reverse; }
  .eye { position: absolute; top: 41%; width: 9px; height: 9px; border-radius: 50%; background: rgba(40,20,55,.75); z-index: 2; }
  .eye.left { left: 34%; }
  .eye.right { right: 34%; }
  .mouth { position: absolute; left: 50%; top: 55%; transform: translateX(-50%); width: 28px; height: 13px; border-bottom: 4px solid rgba(40,20,55,.68); border-radius: 0 0 999px 999px; z-index: 2; }
  @keyframes breathe { 0%,100% { scale: 1; } 50% { scale: 1.035; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (max-width: 900px) {
    main { grid-template-columns: 1fr !important; }
    div[style*='repeat(3, 1fr)'] { grid-template-columns: repeat(2, 1fr) !important; }
  }
`;

createRoot(document.getElementById("root")).render(<App />);
