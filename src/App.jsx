import { useState, useEffect, useRef } from "react";

// ============ DATA ============
const FAMILY = [
  {
    id: 1, name: "Mamma Rosa", emoji: "👩‍🦳", age: 72, role: "Genitore",
    conditions: ["Ipertensione", "Diabete tipo 2"],
    medications: [
      { name: "Ramipril 5mg", time: "08:00", taken: true },
      { name: "Metformina 500mg", time: "13:00", taken: true },
      { name: "Ramipril 5mg", time: "20:00", taken: false },
    ],
    vitals: { heartRate: 72, bloodPressure: "135/82", glucose: 118, sleep: 6.5, steps: 3420 },
    vitalHistory: [
      { date: "Lun", bp: 138, hr: 74 }, { date: "Mar", bp: 132, hr: 71 },
      { date: "Mer", bp: 140, hr: 76 }, { date: "Gio", bp: 135, hr: 72 },
      { date: "Ven", bp: 130, hr: 70 }, { date: "Sab", bp: 137, hr: 73 },
      { date: "Oggi", bp: 135, hr: 72 },
    ],
    appointments: [
      { date: "18 Mar", doctor: "Dott. Bianchi", type: "Cardiologo", time: "10:30" },
      { date: "25 Mar", doctor: "Dott.ssa Verdi", type: "Endocrinologo", time: "15:00" },
    ],
    preventionScore: 78,
    lastUpdate: "12 min fa",
    alerts: [],
  },
  {
    id: 2, name: "Papà Franco", emoji: "👨‍🦳", age: 75, role: "Genitore",
    conditions: ["Aritmia cardiaca", "Colesterolo alto"],
    medications: [
      { name: "Bisoprololo 2.5mg", time: "08:00", taken: true },
      { name: "Atorvastatina 20mg", time: "21:00", taken: false },
    ],
    vitals: { heartRate: 68, bloodPressure: "142/88", glucose: 95, sleep: 5.8, steps: 1850 },
    vitalHistory: [
      { date: "Lun", bp: 145, hr: 70 }, { date: "Mar", bp: 148, hr: 72 },
      { date: "Mer", bp: 140, hr: 65 }, { date: "Gio", bp: 144, hr: 69 },
      { date: "Ven", bp: 146, hr: 71 }, { date: "Sab", bp: 139, hr: 67 },
      { date: "Oggi", bp: 142, hr: 68 },
    ],
    appointments: [
      { date: "20 Mar", doctor: "Dott. Rossi", type: "Cardiologo", time: "09:00" },
    ],
    preventionScore: 62,
    lastUpdate: "34 min fa",
    alerts: [
      { type: "warning", text: "Pressione sopra la media questa settimana", time: "2h fa" },
    ],
  },
  {
    id: 3, name: "Nonna Maria", emoji: "👵", age: 88, role: "Nonno/a",
    conditions: ["Osteoporosi", "Declino cognitivo lieve"],
    medications: [
      { name: "Vitamina D 1000UI", time: "08:00", taken: true },
      { name: "Donepezil 5mg", time: "20:00", taken: false },
    ],
    vitals: { heartRate: 78, bloodPressure: "128/76", glucose: 102, sleep: 7.2, steps: 890 },
    vitalHistory: [
      { date: "Lun", bp: 130, hr: 80 }, { date: "Mar", bp: 126, hr: 77 },
      { date: "Mer", bp: 132, hr: 79 }, { date: "Gio", bp: 128, hr: 78 },
      { date: "Ven", bp: 125, hr: 76 }, { date: "Sab", bp: 130, hr: 80 },
      { date: "Oggi", bp: 128, hr: 78 },
    ],
    appointments: [],
    preventionScore: 71,
    lastUpdate: "1h fa",
    alerts: [
      { type: "info", text: "Passi giornalieri sotto la media. Suggerisci una passeggiata?", time: "3h fa" },
    ],
  },
];

const ALERTS_FEED = [
  { id: 1, type: "warning", member: "Papà Franco", text: "Pressione sistolica 148 mmHg rilevata ieri — sopra la soglia consigliata", time: "2h fa", icon: "⚠️" },
  { id: 2, type: "reminder", member: "Mamma Rosa", text: "Ramipril 5mg delle 20:00 non ancora registrato", time: "45 min fa", icon: "💊" },
  { id: 3, type: "info", member: "Nonna Maria", text: "Solo 890 passi oggi — media settimanale: 1.200", time: "3h fa", icon: "👟" },
  { id: 4, type: "success", member: "Mamma Rosa", text: "Tutti i farmaci del mattino presi in orario", time: "10h fa", icon: "✅" },
  { id: 5, type: "appointment", member: "Papà Franco", text: "Visita cardiologica con Dott. Rossi tra 8 giorni", time: "Oggi", icon: "📅" },
  { id: 6, type: "insight", member: "Famiglia", text: "Il Prevention Score familiare è migliorato del 3% questa settimana", time: "Ieri", icon: "📊" },
];

const LOGS = [
  { id: 1, member: "Mamma Rosa", action: "Farmaco registrato: Metformina 500mg", time: "13:05", type: "med" },
  { id: 2, member: "Papà Franco", action: "Pressione misurata: 142/88 mmHg", time: "11:30", type: "vital" },
  { id: 3, member: "Nonna Maria", action: "Vitamina D registrata", time: "08:15", type: "med" },
  { id: 4, member: "Mamma Rosa", action: "Glicemia: 118 mg/dL", time: "07:45", type: "vital" },
  { id: 5, member: "Papà Franco", action: "Nota vocale: 'Ha detto che dormito male stanotte'", time: "Ieri 21:00", type: "note" },
];

// ============ COMPONENTS ============

function MiniChart({ data, color, height = 48, dataKey = "bp" }) {
  const max = Math.max(...data.map(d => d[dataKey]));
  const min = Math.min(...data.map(d => d[dataKey]));
  const range = max - min || 1;
  const w = 100 / (data.length - 1);

  const points = data.map((d, i) => {
    const x = i * w;
    const y = height - ((d[dataKey] - min) / range) * (height - 8) - 4;
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg viewBox={`0 0 100 ${height}`} style={{ width: "100%", height: `${height}px` }} preserveAspectRatio="none">
      <defs>
        <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <polygon
        points={`0,${height} ${points} 100,${height}`}
        fill={`url(#grad-${color})`}
      />
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ScoreRing({ score, size = 120, stroke = 10 }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 75 ? "#2DD4BF" : score >= 50 ? "#FBBF24" : "#FB7185";

  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#1E293B" strokeWidth={stroke} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 1s ease" }} />
      <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="central"
        fill={color} fontSize={size * 0.28} fontWeight="700"
        style={{ transform: "rotate(90deg)", transformOrigin: "center" }}>
        {score}
      </text>
    </svg>
  );
}

function QRCode({ data }) {
  const grid = 21;
  const cells = [];
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      const isCorner = (x < 7 && y < 7) || (x >= grid-7 && y < 7) || (x < 7 && y >= grid-7);
      const isBorder = isCorner && (x === 0 || x === 6 || y === 0 || y === 6 || (x >= grid-7 && (x === grid-7 || x === grid-1)) || (y >= grid-7 && (y === grid-7 || y === grid-1)));
      const isInner = isCorner && x >= 2 && x <= 4 && y >= 2 && y <= 4;
      const isInnerR = (x >= grid-5 && x <= grid-3 && y >= 2 && y <= 4);
      const isInnerB = (x >= 2 && x <= 4 && y >= grid-5 && y <= grid-3);
      const hash = (data.charCodeAt(((x * 7 + y * 13) % data.length)) + x * y) % 3;
      const filled = isBorder || isInner || isInnerR || isInnerB || (!isCorner && hash === 0);
      if (filled) cells.push(<rect key={`${x}-${y}`} x={x*5} y={y*5} width={5} height={5} fill="#1B5E3B" rx={0.5} />);
    }
  }
  return (
    <svg viewBox={`0 0 ${grid*5} ${grid*5}`} style={{ width: "200px", height: "200px", background: "white", borderRadius: "12px", padding: "12px" }}>
      {cells}
    </svg>
  );
}

// ============ SCREENS ============

function HomeScreen({ family, alerts, onSelectMember, onNavigate }) {
  const totalScore = Math.round(family.reduce((s, m) => s + m.preventionScore, 0) / family.length);
  const pendingMeds = family.reduce((s, m) => s + m.medications.filter(med => !med.taken).length, 0);
  const totalAlerts = alerts.filter(a => a.type === "warning").length;

  return (
    <div style={{ padding: "0 20px 100px" }}>
      {/* Greeting */}
      <div style={{ padding: "24px 0 16px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p style={{ fontSize: "14px", color: "#94A3B8", margin: 0, fontFamily: "'DM Sans', sans-serif" }}>Buonasera, Vincenzo</p>
          <h1 style={{ fontSize: "26px", color: "#F1F5F9", margin: "4px 0 0", fontFamily: "'Fraunces', serif", fontWeight: 600 }}>La tua famiglia</h1>
        </div>
        <button onClick={() => onNavigate("emergency")} style={{
          background: "rgba(251,113,133,0.1)", border: "1px solid rgba(251,113,133,0.25)",
          borderRadius: "12px", padding: "8px 14px", cursor: "pointer",
          color: "#FB7185", fontSize: "12px", fontWeight: 600, marginTop: "4px",
          display: "flex", alignItems: "center", gap: "6px",
        }}>🆘 SOS</button>
      </div>

      {/* Quick Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginBottom: "24px" }}>
        {[
          { label: "Score", value: totalScore, color: totalScore >= 70 ? "#2DD4BF" : "#FBBF24", suffix: "/100" },
          { label: "Farmaci", value: pendingMeds, color: pendingMeds > 0 ? "#FB7185" : "#2DD4BF", suffix: " da fare" },
          { label: "Alert", value: totalAlerts, color: totalAlerts > 0 ? "#FBBF24" : "#2DD4BF", suffix: totalAlerts === 1 ? " attivo" : " attivi" },
        ].map((stat, i) => (
          <div key={i} style={{
            background: "rgba(30,41,59,0.7)", borderRadius: "16px", padding: "16px 12px",
            textAlign: "center", border: "1px solid rgba(255,255,255,0.06)",
            backdropFilter: "blur(10px)",
          }}>
            <div style={{ fontSize: "24px", fontWeight: 700, color: stat.color, fontFamily: "'Fraunces', serif" }}>
              {stat.value}<span style={{ fontSize: "12px", fontWeight: 400 }}>{stat.suffix}</span>
            </div>
            <div style={{ fontSize: "11px", color: "#64748B", marginTop: "4px", textTransform: "uppercase", letterSpacing: "0.5px" }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Family Members */}
      <div style={{ marginBottom: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
          <h2 style={{ fontSize: "16px", color: "#CBD5E1", margin: 0, fontWeight: 600 }}>Membri della famiglia</h2>
          <button style={{ background: "none", border: "none", color: "#2DD4BF", fontSize: "13px", cursor: "pointer" }}>+ Aggiungi</button>
        </div>
        {family.map(member => (
          <div key={member.id} onClick={() => onSelectMember(member)}
            style={{
              background: "rgba(30,41,59,0.7)", borderRadius: "16px", padding: "16px",
              marginBottom: "10px", cursor: "pointer", border: "1px solid rgba(255,255,255,0.06)",
              transition: "all 0.2s", backdropFilter: "blur(10px)",
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(45,212,191,0.3)"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <div style={{
                width: "52px", height: "52px", borderRadius: "16px",
                background: "linear-gradient(135deg, rgba(45,212,191,0.15), rgba(27,94,59,0.2))",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: "26px",
                flexShrink: 0,
              }}>
                {member.emoji}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h3 style={{ fontSize: "16px", color: "#F1F5F9", margin: 0, fontWeight: 600 }}>{member.name}</h3>
                  <span style={{ fontSize: "11px", color: "#64748B" }}>{member.lastUpdate}</span>
                </div>
                <div style={{ display: "flex", gap: "6px", marginTop: "6px", flexWrap: "wrap" }}>
                  {member.conditions.map((c, i) => (
                    <span key={i} style={{
                      fontSize: "11px", color: "#94A3B8", background: "rgba(148,163,184,0.1)",
                      padding: "2px 8px", borderRadius: "6px",
                    }}>{c}</span>
                  ))}
                </div>
                <div style={{ display: "flex", gap: "16px", marginTop: "10px", alignItems: "center" }}>
                  <span style={{ fontSize: "12px", color: "#64748B" }}>
                    ❤️ {member.vitals.heartRate} bpm
                  </span>
                  <span style={{ fontSize: "12px", color: member.vitals.bloodPressure.split("/")[0] > 140 ? "#FB7185" : "#64748B" }}>
                    🩸 {member.vitals.bloodPressure}
                  </span>
                  <span style={{ fontSize: "12px", color: "#64748B" }}>
                    💊 {member.medications.filter(m => m.taken).length}/{member.medications.length}
                  </span>
                  {member.alerts.length > 0 && (
                    <span style={{
                      fontSize: "11px", color: "#FBBF24", background: "rgba(251,191,36,0.1)",
                      padding: "2px 8px", borderRadius: "6px",
                    }}>⚠️ {member.alerts.length}</span>
                  )}
                </div>
              </div>
              <div style={{ color: "#475569", fontSize: "18px", flexShrink: 0 }}>›</div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div>
        <h2 style={{ fontSize: "16px", color: "#CBD5E1", margin: "0 0 12px", fontWeight: 600 }}>Attività recente</h2>
        {LOGS.slice(0, 4).map(log => (
          <div key={log.id} style={{
            display: "flex", gap: "12px", padding: "12px 0",
            borderBottom: "1px solid rgba(255,255,255,0.04)",
          }}>
            <div style={{
              width: "32px", height: "32px", borderRadius: "10px", flexShrink: 0,
              background: log.type === "med" ? "rgba(45,212,191,0.12)" : log.type === "vital" ? "rgba(56,189,248,0.12)" : "rgba(167,139,250,0.12)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px",
            }}>
              {log.type === "med" ? "💊" : log.type === "vital" ? "❤️" : "🎤"}
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: "13px", color: "#CBD5E1", margin: 0 }}>{log.action}</p>
              <p style={{ fontSize: "11px", color: "#64748B", margin: "2px 0 0" }}>{log.member} · {log.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MemberScreen({ member, onBack }) {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div style={{ padding: "0 20px 100px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "20px 0" }}>
        <button onClick={onBack} style={{
          background: "rgba(30,41,59,0.7)", border: "1px solid rgba(255,255,255,0.08)",
          color: "#CBD5E1", borderRadius: "12px", width: "36px", height: "36px",
          cursor: "pointer", fontSize: "16px", display: "flex", alignItems: "center", justifyContent: "center",
        }}>←</button>
        <div style={{
          width: "48px", height: "48px", borderRadius: "14px",
          background: "linear-gradient(135deg, rgba(45,212,191,0.15), rgba(27,94,59,0.2))",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px",
        }}>{member.emoji}</div>
        <div>
          <h1 style={{ fontSize: "20px", color: "#F1F5F9", margin: 0, fontFamily: "'Fraunces', serif" }}>{member.name}</h1>
          <p style={{ fontSize: "13px", color: "#64748B", margin: 0 }}>{member.age} anni · Aggiornato {member.lastUpdate}</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "4px", marginBottom: "20px", background: "rgba(30,41,59,0.5)", borderRadius: "12px", padding: "4px" }}>
        {[
          { id: "overview", label: "Panoramica" },
          { id: "meds", label: "Farmaci" },
          { id: "vitals", label: "Parametri" },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
            flex: 1, padding: "10px", borderRadius: "10px", border: "none",
            background: activeTab === tab.id ? "rgba(45,212,191,0.15)" : "transparent",
            color: activeTab === tab.id ? "#2DD4BF" : "#64748B",
            fontSize: "13px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s",
          }}>{tab.label}</button>
        ))}
      </div>

      {activeTab === "overview" && (
        <>
          {/* Prevention Score */}
          <div style={{
            background: "rgba(30,41,59,0.7)", borderRadius: "20px", padding: "24px",
            textAlign: "center", marginBottom: "16px", border: "1px solid rgba(255,255,255,0.06)",
          }}>
            <p style={{ fontSize: "12px", color: "#64748B", margin: "0 0 12px", textTransform: "uppercase", letterSpacing: "1px" }}>Prevention Score</p>
            <ScoreRing score={member.preventionScore} />
            <p style={{ fontSize: "13px", color: "#94A3B8", marginTop: "12px" }}>
              {member.preventionScore >= 75 ? "Ottimo! Continua così" :
               member.preventionScore >= 50 ? "Buono, ma c'è margine di miglioramento" : "Attenzione: serve più prevenzione"}
            </p>
          </div>

          {/* Alerts */}
          {member.alerts.length > 0 && (
            <div style={{ marginBottom: "16px" }}>
              {member.alerts.map((alert, i) => (
                <div key={i} style={{
                  background: alert.type === "warning" ? "rgba(251,191,36,0.08)" : "rgba(56,189,248,0.08)",
                  border: `1px solid ${alert.type === "warning" ? "rgba(251,191,36,0.2)" : "rgba(56,189,248,0.2)"}`,
                  borderRadius: "14px", padding: "14px 16px", marginBottom: "8px",
                }}>
                  <p style={{ fontSize: "13px", color: alert.type === "warning" ? "#FBBF24" : "#38BDF8", margin: 0, fontWeight: 500 }}>
                    {alert.type === "warning" ? "⚠️" : "ℹ️"} {alert.text}
                  </p>
                  <p style={{ fontSize: "11px", color: "#64748B", margin: "4px 0 0" }}>{alert.time}</p>
                </div>
              ))}
            </div>
          )}

          {/* Quick Vitals */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "16px" }}>
            {[
              { label: "Battito", value: member.vitals.heartRate, unit: "bpm", icon: "❤️", color: "#FB7185" },
              { label: "Pressione", value: member.vitals.bloodPressure, unit: "mmHg", icon: "🩸", color: "#38BDF8" },
              { label: "Glicemia", value: member.vitals.glucose, unit: "mg/dL", icon: "🩸", color: "#A78BFA" },
              { label: "Passi", value: member.vitals.steps.toLocaleString(), unit: "oggi", icon: "👟", color: "#2DD4BF" },
            ].map((v, i) => (
              <div key={i} style={{
                background: "rgba(30,41,59,0.7)", borderRadius: "16px", padding: "16px",
                border: "1px solid rgba(255,255,255,0.06)",
              }}>
                <div style={{ fontSize: "14px", marginBottom: "8px" }}>{v.icon}</div>
                <div style={{ fontSize: "22px", fontWeight: 700, color: v.color, fontFamily: "'Fraunces', serif" }}>{v.value}</div>
                <div style={{ fontSize: "11px", color: "#64748B" }}>{v.unit} · {v.label}</div>
              </div>
            ))}
          </div>

          {/* Appointments */}
          {member.appointments.length > 0 && (
            <div style={{
              background: "rgba(30,41,59,0.7)", borderRadius: "16px", padding: "16px",
              border: "1px solid rgba(255,255,255,0.06)", marginBottom: "16px",
            }}>
              <h3 style={{ fontSize: "14px", color: "#CBD5E1", margin: "0 0 12px", fontWeight: 600 }}>📅 Prossime visite</h3>
              {member.appointments.map((apt, i) => (
                <div key={i} style={{
                  display: "flex", justifyContent: "space-between", padding: "10px 0",
                  borderBottom: i < member.appointments.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                }}>
                  <div>
                    <p style={{ fontSize: "13px", color: "#F1F5F9", margin: 0, fontWeight: 500 }}>{apt.doctor}</p>
                    <p style={{ fontSize: "12px", color: "#64748B", margin: "2px 0 0" }}>{apt.type}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ fontSize: "13px", color: "#2DD4BF", margin: 0, fontWeight: 600 }}>{apt.date}</p>
                    <p style={{ fontSize: "12px", color: "#64748B", margin: "2px 0 0" }}>{apt.time}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === "meds" && (
        <div>
          <div style={{
            background: "rgba(30,41,59,0.7)", borderRadius: "16px", padding: "16px",
            border: "1px solid rgba(255,255,255,0.06)",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
              <h3 style={{ fontSize: "14px", color: "#CBD5E1", margin: 0, fontWeight: 600 }}>Farmaci di oggi</h3>
              <span style={{ fontSize: "13px", color: "#2DD4BF", fontWeight: 600 }}>
                {member.medications.filter(m => m.taken).length}/{member.medications.length} completati
              </span>
            </div>
            {member.medications.map((med, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: "12px", padding: "14px 0",
                borderBottom: i < member.medications.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
              }}>
                <div style={{
                  width: "36px", height: "36px", borderRadius: "10px",
                  background: med.taken ? "rgba(45,212,191,0.15)" : "rgba(251,113,133,0.1)",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px",
                  flexShrink: 0,
                }}>
                  {med.taken ? "✅" : "⏰"}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: "14px", color: "#F1F5F9", margin: 0, fontWeight: 500 }}>{med.name}</p>
                  <p style={{ fontSize: "12px", color: "#64748B", margin: "2px 0 0" }}>Previsto: {med.time}</p>
                </div>
                <div style={{
                  fontSize: "11px", fontWeight: 600, padding: "4px 10px", borderRadius: "8px",
                  background: med.taken ? "rgba(45,212,191,0.1)" : "rgba(251,113,133,0.1)",
                  color: med.taken ? "#2DD4BF" : "#FB7185",
                }}>
                  {med.taken ? "Preso" : "In attesa"}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "vitals" && (
        <div>
          {/* BP Chart */}
          <div style={{
            background: "rgba(30,41,59,0.7)", borderRadius: "16px", padding: "16px",
            border: "1px solid rgba(255,255,255,0.06)", marginBottom: "12px",
          }}>
            <h3 style={{ fontSize: "14px", color: "#CBD5E1", margin: "0 0 4px", fontWeight: 600 }}>Pressione sistolica</h3>
            <p style={{ fontSize: "11px", color: "#64748B", margin: "0 0 12px" }}>Ultima settimana</p>
            <MiniChart data={member.vitalHistory} color="#38BDF8" height={60} dataKey="bp" />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px" }}>
              {member.vitalHistory.map((d, i) => (
                <span key={i} style={{ fontSize: "10px", color: "#475569" }}>{d.date}</span>
              ))}
            </div>
          </div>

          {/* HR Chart */}
          <div style={{
            background: "rgba(30,41,59,0.7)", borderRadius: "16px", padding: "16px",
            border: "1px solid rgba(255,255,255,0.06)", marginBottom: "12px",
          }}>
            <h3 style={{ fontSize: "14px", color: "#CBD5E1", margin: "0 0 4px", fontWeight: 600 }}>Frequenza cardiaca</h3>
            <p style={{ fontSize: "11px", color: "#64748B", margin: "0 0 12px" }}>Ultima settimana</p>
            <MiniChart data={member.vitalHistory} color="#FB7185" height={60} dataKey="hr" />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px" }}>
              {member.vitalHistory.map((d, i) => (
                <span key={i} style={{ fontSize: "10px", color: "#475569" }}>{d.date}</span>
              ))}
            </div>
          </div>

          {/* Sleep & Steps */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div style={{
              background: "rgba(30,41,59,0.7)", borderRadius: "16px", padding: "16px",
              border: "1px solid rgba(255,255,255,0.06)",
            }}>
              <p style={{ fontSize: "12px", color: "#64748B", margin: "0 0 8px" }}>🌙 Sonno</p>
              <p style={{ fontSize: "24px", color: "#A78BFA", margin: 0, fontWeight: 700, fontFamily: "'Fraunces', serif" }}>{member.vitals.sleep}h</p>
              <p style={{ fontSize: "11px", color: "#64748B", margin: "4px 0 0" }}>stanotte</p>
            </div>
            <div style={{
              background: "rgba(30,41,59,0.7)", borderRadius: "16px", padding: "16px",
              border: "1px solid rgba(255,255,255,0.06)",
            }}>
              <p style={{ fontSize: "12px", color: "#64748B", margin: "0 0 8px" }}>👟 Passi</p>
              <p style={{ fontSize: "24px", color: "#2DD4BF", margin: 0, fontWeight: 700, fontFamily: "'Fraunces', serif" }}>{member.vitals.steps.toLocaleString()}</p>
              <p style={{ fontSize: "11px", color: "#64748B", margin: "4px 0 0" }}>oggi</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AlertsScreen() {
  return (
    <div style={{ padding: "0 20px 100px" }}>
      <div style={{ padding: "24px 0 16px" }}>
        <h1 style={{ fontSize: "26px", color: "#F1F5F9", margin: 0, fontFamily: "'Fraunces', serif", fontWeight: 600 }}>Notifiche</h1>
        <p style={{ fontSize: "14px", color: "#64748B", margin: "4px 0 0" }}>Ti avvisiamo solo quando serve davvero</p>
      </div>
      {ALERTS_FEED.map(alert => (
        <div key={alert.id} style={{
          display: "flex", gap: "14px", padding: "16px",
          background: "rgba(30,41,59,0.7)", borderRadius: "16px", marginBottom: "10px",
          border: `1px solid ${alert.type === "warning" ? "rgba(251,191,36,0.15)" : "rgba(255,255,255,0.06)"}`,
        }}>
          <div style={{ fontSize: "22px", flexShrink: 0, marginTop: "2px" }}>{alert.icon}</div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: "11px", color: "#2DD4BF", margin: "0 0 4px", fontWeight: 600 }}>{alert.member}</p>
            <p style={{ fontSize: "13px", color: "#CBD5E1", margin: 0, lineHeight: 1.5 }}>{alert.text}</p>
            <p style={{ fontSize: "11px", color: "#475569", margin: "6px 0 0" }}>{alert.time}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmergencyScreen() {
  const [selectedMember, setSelectedMember] = useState(FAMILY[0]);

  return (
    <div style={{ padding: "0 20px 100px" }}>
      <div style={{ padding: "24px 0 16px" }}>
        <h1 style={{ fontSize: "26px", color: "#F1F5F9", margin: 0, fontFamily: "'Fraunces', serif", fontWeight: 600 }}>Passaporto d'Emergenza</h1>
        <p style={{ fontSize: "14px", color: "#64748B", margin: "4px 0 0" }}>QR code con le info vitali per i soccorritori</p>
      </div>

      {/* Member selector */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px", overflowX: "auto" }}>
        {FAMILY.map(m => (
          <button key={m.id} onClick={() => setSelectedMember(m)} style={{
            background: selectedMember.id === m.id ? "rgba(45,212,191,0.15)" : "rgba(30,41,59,0.7)",
            border: `1px solid ${selectedMember.id === m.id ? "rgba(45,212,191,0.3)" : "rgba(255,255,255,0.06)"}`,
            borderRadius: "12px", padding: "10px 16px", cursor: "pointer", whiteSpace: "nowrap",
            color: selectedMember.id === m.id ? "#2DD4BF" : "#94A3B8", fontSize: "13px", fontWeight: 500,
          }}>
            {m.emoji} {m.name.split(" ")[1]}
          </button>
        ))}
      </div>

      {/* QR Card */}
      <div style={{
        background: "rgba(30,41,59,0.7)", borderRadius: "24px", padding: "32px 24px",
        border: "1px solid rgba(255,255,255,0.06)", textAlign: "center",
      }}>
        <div style={{ fontSize: "40px", marginBottom: "12px" }}>{selectedMember.emoji}</div>
        <h2 style={{ fontSize: "20px", color: "#F1F5F9", margin: "0 0 4px", fontWeight: 600 }}>{selectedMember.name}</h2>
        <p style={{ fontSize: "13px", color: "#64748B", margin: "0 0 24px" }}>{selectedMember.age} anni</p>

        <div style={{ display: "flex", justifyContent: "center", marginBottom: "24px" }}>
          <QRCode data={`FHOS-${selectedMember.id}-${selectedMember.name}`} />
        </div>

        <p style={{ fontSize: "12px", color: "#64748B", margin: "0 0 20px" }}>Scansiona in caso di emergenza</p>

        <div style={{ textAlign: "left", background: "rgba(15,23,42,0.5)", borderRadius: "16px", padding: "16px" }}>
          <h3 style={{ fontSize: "12px", color: "#2DD4BF", margin: "0 0 12px", textTransform: "uppercase", letterSpacing: "1px" }}>Informazioni di emergenza</h3>
          {[
            { label: "Gruppo sanguigno", value: "A+" },
            { label: "Allergie", value: "Penicillina" },
            { label: "Patologie", value: selectedMember.conditions.join(", ") },
            { label: "Farmaci in uso", value: selectedMember.medications.map(m => m.name).join(", ") },
            { label: "Contatto ICE", value: "Vincenzo — 333 XXX XXXX" },
            { label: "Medico curante", value: "Dott. Lombardi — 02 XXX XXXX" },
          ].map((info, i) => (
            <div key={i} style={{
              display: "flex", justifyContent: "space-between", padding: "8px 0",
              borderBottom: i < 5 ? "1px solid rgba(255,255,255,0.04)" : "none",
              gap: "12px",
            }}>
              <span style={{ fontSize: "12px", color: "#64748B", flexShrink: 0 }}>{info.label}</span>
              <span style={{ fontSize: "12px", color: "#CBD5E1", textAlign: "right", fontWeight: 500 }}>{info.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function LogScreen() {
  const [inputText, setInputText] = useState("");
  const [selectedType, setSelectedType] = useState("text");

  return (
    <div style={{ padding: "0 20px 100px" }}>
      <div style={{ padding: "24px 0 16px" }}>
        <h1 style={{ fontSize: "26px", color: "#F1F5F9", margin: 0, fontFamily: "'Fraunces', serif", fontWeight: 600 }}>Registra</h1>
        <p style={{ fontSize: "14px", color: "#64748B", margin: "4px 0 0" }}>Voce, testo o foto — tu scegli, l'AI capisce</p>
      </div>

      {/* Input Type Selector */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
        {[
          { id: "text", icon: "✏️", label: "Testo" },
          { id: "voice", icon: "🎤", label: "Voce" },
          { id: "photo", icon: "📷", label: "Foto" },
        ].map(t => (
          <button key={t.id} onClick={() => setSelectedType(t.id)} style={{
            flex: 1, padding: "14px", borderRadius: "14px", cursor: "pointer",
            background: selectedType === t.id ? "rgba(45,212,191,0.12)" : "rgba(30,41,59,0.7)",
            border: `1px solid ${selectedType === t.id ? "rgba(45,212,191,0.3)" : "rgba(255,255,255,0.06)"}`,
            color: selectedType === t.id ? "#2DD4BF" : "#94A3B8",
            fontSize: "13px", fontWeight: 500, textAlign: "center",
          }}>
            <div style={{ fontSize: "22px", marginBottom: "6px" }}>{t.icon}</div>
            {t.label}
          </button>
        ))}
      </div>

      {/* Input Area */}
      {selectedType === "text" && (
        <div style={{
          background: "rgba(30,41,59,0.7)", borderRadius: "20px", padding: "20px",
          border: "1px solid rgba(255,255,255,0.06)", marginBottom: "16px",
        }}>
          <textarea
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            placeholder="Es: 'Mamma ha preso la pressione, è 135/82. Ha anche detto che ha dormito poco stanotte.'"
            style={{
              width: "100%", minHeight: "120px", background: "transparent", border: "none",
              color: "#CBD5E1", fontSize: "15px", lineHeight: 1.6, resize: "none", outline: "none",
              fontFamily: "'DM Sans', sans-serif",
            }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "12px" }}>
            <select style={{
              background: "rgba(15,23,42,0.5)", border: "1px solid rgba(255,255,255,0.08)",
              color: "#94A3B8", borderRadius: "10px", padding: "8px 12px", fontSize: "13px",
            }}>
              <option>👩‍🦳 Mamma Rosa</option>
              <option>👨‍🦳 Papà Franco</option>
              <option>👵 Nonna Maria</option>
            </select>
            <button style={{
              background: "linear-gradient(135deg, #1B5E3B, #2DD4BF)", border: "none",
              color: "white", borderRadius: "12px", padding: "10px 24px", fontSize: "14px",
              fontWeight: 600, cursor: "pointer",
            }}>
              Registra →
            </button>
          </div>
        </div>
      )}

      {selectedType === "voice" && (
        <div style={{
          background: "rgba(30,41,59,0.7)", borderRadius: "20px", padding: "40px 20px",
          border: "1px solid rgba(255,255,255,0.06)", marginBottom: "16px", textAlign: "center",
        }}>
          <div style={{
            width: "80px", height: "80px", borderRadius: "50%", margin: "0 auto 16px",
            background: "linear-gradient(135deg, rgba(45,212,191,0.2), rgba(27,94,59,0.3))",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: "32px",
            cursor: "pointer", border: "2px solid rgba(45,212,191,0.3)",
          }}>
            🎤
          </div>
          <p style={{ fontSize: "15px", color: "#CBD5E1", margin: "0 0 8px" }}>Tocca per registrare</p>
          <p style={{ fontSize: "12px", color: "#64748B", margin: 0 }}>Parla naturalmente, l'AI trascrive e categorizza</p>
        </div>
      )}

      {selectedType === "photo" && (
        <div style={{
          background: "rgba(30,41,59,0.7)", borderRadius: "20px", padding: "40px 20px",
          border: "1px dashed rgba(45,212,191,0.3)", marginBottom: "16px", textAlign: "center",
          cursor: "pointer",
        }}>
          <div style={{ fontSize: "40px", marginBottom: "12px" }}>📷</div>
          <p style={{ fontSize: "15px", color: "#CBD5E1", margin: "0 0 8px" }}>Scatta o carica una foto</p>
          <p style={{ fontSize: "12px", color: "#64748B", margin: 0 }}>Referti, farmaci, pasti — l'AI riconosce tutto</p>
        </div>
      )}

      {/* Quick Actions */}
      <h3 style={{ fontSize: "14px", color: "#CBD5E1", margin: "0 0 12px", fontWeight: 600 }}>Azioni rapide</h3>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
        {[
          { icon: "💊", label: "Registra farmaco", color: "rgba(45,212,191,0.1)" },
          { icon: "🩸", label: "Pressione", color: "rgba(56,189,248,0.1)" },
          { icon: "🩸", label: "Glicemia", color: "rgba(167,139,250,0.1)" },
          { icon: "📅", label: "Nuova visita", color: "rgba(251,191,36,0.1)" },
        ].map((action, i) => (
          <button key={i} style={{
            background: "rgba(30,41,59,0.7)", borderRadius: "14px", padding: "16px",
            border: "1px solid rgba(255,255,255,0.06)", cursor: "pointer", textAlign: "left",
          }}>
            <div style={{
              width: "36px", height: "36px", borderRadius: "10px", background: action.color,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px",
              marginBottom: "10px",
            }}>{action.icon}</div>
            <p style={{ fontSize: "13px", color: "#CBD5E1", margin: 0, fontWeight: 500 }}>{action.label}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

function AskAIScreen() {
  const [messages, setMessages] = useState([
    { id: 1, role: "ai", text: "Ciao Vincenzo! Sono il tuo assistente FamilyHealth. Posso rispondere a domande sulla salute della tua famiglia, generare report, o aiutarti a capire i dati. Chiedimi qualsiasi cosa!" },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatRef = useRef(null);

  const SAMPLE_QUESTIONS = [
    "Com'è la pressione di papà questa settimana?",
    "Mamma ha preso tutti i farmaci oggi?",
    "Genera un report per il cardiologo",
    "Chi ha il Prevention Score più basso?",
    "Cosa porto alla visita di mamma?",
  ];

  const AI_RESPONSES = {
    "pressione": { text: "La pressione di Papà Franco questa settimana mostra un andamento leggermente elevato. La media sistolica è stata di 142 mmHg (soglia consigliata: <140). Il valore più alto è stato martedì (148 mmHg). Ti consiglio di parlarne con il Dott. Rossi alla visita del 20 marzo.", chart: true },
    "farmaci": { text: "Mamma Rosa ha preso 2 farmaci su 3 oggi. Il Ramipril delle 20:00 non è ancora stato registrato. Vuoi che le invii un promemoria gentile?", action: "remind" },
    "report": { text: "Ho preparato un riepilogo per il cardiologo di Papà Franco:\n\n📊 Pressione media (7gg): 142/88 mmHg\n❤️ FC media: 68 bpm\n💊 Aderenza terapeutica: 85%\n🌙 Sonno medio: 5.8h/notte\n👟 Passi medi: 1.850/giorno\n\nNoto un trend di pressione leggermente sopra soglia. Consiglio di discutere un possibile aggiustamento del Bisoprololo.", action: "export" },
    "score": { text: "Il Prevention Score più basso è quello di Papà Franco: 62/100. I fattori che lo abbassano sono:\n\n• Pressione sopra la media (-15 punti)\n• Pochi passi giornalieri (-12 punti)\n• Sonno insufficiente (-8 punti)\n\nNonna Maria è a 71 e Mamma Rosa a 78." },
    "visita": { text: "Per la visita di Mamma Rosa (Dott.ssa Verdi — Endocrinologo, 25 marzo):\n\n📋 Porta con te:\n• Ultimo esame glicemia (118 mg/dL)\n• Storico pressione ultimi 30 giorni\n• Lista farmaci aggiornata\n• Referti esami sangue\n\nVuoi che generi un PDF con tutto questo?", action: "pdf" },
  };

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { id: Date.now(), role: "user", text: input }]);
    const q = input.toLowerCase();
    setInput("");
    setIsTyping(true);
    setTimeout(() => {
      let r = { text: "Ho analizzato i dati della tua famiglia. Al momento tutto nella norma, ma continuerò a monitorare. C'è qualcos'altro?" };
      if (q.includes("pressione") || q.includes("papà") || q.includes("franco")) r = AI_RESPONSES["pressione"];
      else if (q.includes("farmac") || q.includes("pillol") || q.includes("preso")) r = AI_RESPONSES["farmaci"];
      else if (q.includes("report") || q.includes("riepilog") || q.includes("cardiolog")) r = AI_RESPONSES["report"];
      else if (q.includes("score") || q.includes("puntegg") || q.includes("basso")) r = AI_RESPONSES["score"];
      else if (q.includes("visita") || q.includes("preparar") || q.includes("portare")) r = AI_RESPONSES["visita"];
      setMessages(prev => [...prev, { id: Date.now() + 1, role: "ai", ...r }]);
      setIsTyping(false);
    }, 1200 + Math.random() * 800);
  };

  useEffect(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; }, [messages, isTyping]);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 100px)" }}>
      <div style={{ padding: "24px 20px 12px" }}>
        <h1 style={{ fontSize: "26px", color: "#F1F5F9", margin: 0, fontFamily: "'Fraunces', serif", fontWeight: 600 }}>Chiedi all'AI</h1>
        <p style={{ fontSize: "14px", color: "#64748B", margin: "4px 0 0" }}>Fai domande sulla salute della tua famiglia</p>
      </div>
      <div ref={chatRef} style={{ flex: 1, overflowY: "auto", padding: "0 20px", scrollBehavior: "smooth" }}>
        {messages.map(msg => (
          <div key={msg.id} style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start", marginBottom: "12px" }}>
            <div style={{
              maxWidth: "85%", padding: "14px 16px",
              borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
              background: msg.role === "user" ? "linear-gradient(135deg, #1B5E3B, #166534)" : "rgba(30,41,59,0.8)",
              border: msg.role === "user" ? "none" : "1px solid rgba(255,255,255,0.06)",
            }}>
              {msg.role === "ai" && (
                <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
                  <div style={{ width: "20px", height: "20px", borderRadius: "6px", background: "linear-gradient(135deg, #2DD4BF, #1B5E3B)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", color: "white" }}>✦</div>
                  <span style={{ fontSize: "11px", color: "#2DD4BF", fontWeight: 600 }}>FamilyHealth AI</span>
                </div>
              )}
              <p style={{ fontSize: "14px", color: "#E2E8F0", margin: 0, lineHeight: 1.6, whiteSpace: "pre-line" }}>{msg.text}</p>
              {msg.chart && (
                <div style={{ marginTop: "12px", background: "rgba(15,23,42,0.5)", borderRadius: "12px", padding: "12px" }}>
                  <p style={{ fontSize: "11px", color: "#64748B", margin: "0 0 8px" }}>Pressione sistolica — Ultima settimana</p>
                  <MiniChart data={FAMILY[1].vitalHistory} color="#38BDF8" height={50} dataKey="bp" />
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: "6px" }}>
                    {FAMILY[1].vitalHistory.map((d, i) => (<span key={i} style={{ fontSize: "9px", color: "#475569" }}>{d.date}</span>))}
                  </div>
                </div>
              )}
              {msg.action && (
                <button style={{ marginTop: "12px", background: "rgba(45,212,191,0.12)", border: "1px solid rgba(45,212,191,0.25)", borderRadius: "10px", padding: "8px 16px", color: "#2DD4BF", fontSize: "12px", fontWeight: 600, cursor: "pointer", width: "100%" }}>
                  {msg.action === "remind" ? "📲 Invia promemoria a Mamma" : msg.action === "export" ? "📄 Esporta report PDF" : msg.action === "pdf" ? "📄 Genera PDF per la visita" : "→"}
                </button>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div style={{ display: "flex", marginBottom: "12px" }}>
            <div style={{ padding: "14px 20px", borderRadius: "18px 18px 18px 4px", background: "rgba(30,41,59,0.8)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ display: "flex", gap: "4px" }}>
                {[0, 1, 2].map(i => (<div key={i} style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#2DD4BF", animation: `typingDot 1.4s ease-in-out ${i * 0.2}s infinite`, opacity: 0.4 }} />))}
              </div>
            </div>
          </div>
        )}
      </div>
      {messages.length <= 2 && (
        <div style={{ padding: "8px 20px", overflowX: "auto", display: "flex", gap: "8px" }}>
          {SAMPLE_QUESTIONS.map((q, i) => (
            <button key={i} onClick={() => setInput(q)} style={{ background: "rgba(30,41,59,0.7)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px", padding: "10px 14px", color: "#94A3B8", fontSize: "12px", cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0 }}>{q}</button>
          ))}
        </div>
      )}
      <div style={{ padding: "12px 20px 16px" }}>
        <div style={{ display: "flex", gap: "10px", background: "rgba(30,41,59,0.7)", borderRadius: "16px", padding: "6px 6px 6px 16px", border: "1px solid rgba(255,255,255,0.08)", alignItems: "center" }}>
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSend()} placeholder="Chiedimi qualcosa..." style={{ flex: 1, background: "none", border: "none", color: "#E2E8F0", fontSize: "14px", outline: "none", fontFamily: "'DM Sans', sans-serif" }} />
          <button onClick={handleSend} style={{ width: "40px", height: "40px", borderRadius: "12px", background: input.trim() ? "linear-gradient(135deg, #1B5E3B, #2DD4BF)" : "rgba(100,116,139,0.2)", border: "none", color: "white", fontSize: "18px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>↑</button>
        </div>
      </div>
      <style>{`@keyframes typingDot { 0%, 60%, 100% { opacity: 0.4; transform: translateY(0); } 30% { opacity: 1; transform: translateY(-4px); } }`}</style>
    </div>
  );
}

function FamilyShareScreen() {
  const MEMBERS = [
    { name: "Vincenzo (tu)", role: "Admin", emoji: "👨", status: "online", perm: "Accesso completo" },
    { name: "Lucia (sorella)", role: "Caregiver", emoji: "👩", status: "online", perm: "Vede tutti i profili" },
    { name: "Marco (fratello)", role: "Osservatore", emoji: "👨", status: "offline", perm: "Solo notifiche" },
    { name: "Anna (badante)", role: "Assistente", emoji: "👩‍⚕️", status: "offline", perm: "Solo Nonna Maria" },
  ];
  const ACTIVITY = [
    { from: "Lucia", action: "ha aggiornato la pressione di Mamma Rosa", time: "1h fa", icon: "🩸" },
    { from: "Anna", action: "ha registrato il farmaco di Nonna Maria", time: "3h fa", icon: "💊" },
    { from: "Tu", action: "hai condiviso il report di Franco con Dott. Rossi", time: "Ieri", icon: "📄" },
    { from: "Lucia", action: "ha aggiunto una nota: 'Mamma sembra stanca oggi'", time: "Ieri", icon: "📝" },
  ];
  return (
    <div style={{ padding: "0 20px 100px" }}>
      <div style={{ padding: "24px 0 16px" }}>
        <h1 style={{ fontSize: "26px", color: "#F1F5F9", margin: 0, fontFamily: "'Fraunces', serif", fontWeight: 600 }}>Cerchia</h1>
        <p style={{ fontSize: "14px", color: "#64748B", margin: "4px 0 0" }}>Coordinamento e condivisione</p>
      </div>
      <div style={{ background: "rgba(30,41,59,0.7)", borderRadius: "20px", padding: "20px", border: "1px solid rgba(255,255,255,0.06)", marginBottom: "16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h3 style={{ fontSize: "14px", color: "#CBD5E1", margin: 0, fontWeight: 600 }}>Cerchia familiare</h3>
          <button style={{ background: "rgba(45,212,191,0.1)", border: "1px solid rgba(45,212,191,0.25)", color: "#2DD4BF", borderRadius: "10px", padding: "6px 14px", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}>+ Invita</button>
        </div>
        {MEMBERS.map((m, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 0", borderBottom: i < MEMBERS.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
            <div style={{ position: "relative" }}>
              <div style={{ width: "44px", height: "44px", borderRadius: "14px", background: "rgba(45,212,191,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px" }}>{m.emoji}</div>
              <div style={{ position: "absolute", bottom: -2, right: -2, width: "12px", height: "12px", borderRadius: "50%", border: "2px solid #0F172A", background: m.status === "online" ? "#2DD4BF" : "#475569" }} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: "14px", color: "#F1F5F9", margin: 0, fontWeight: 500 }}>{m.name}</p>
              <p style={{ fontSize: "12px", color: "#64748B", margin: "2px 0 0" }}>{m.perm}</p>
            </div>
            <span style={{
              fontSize: "11px", padding: "4px 10px", borderRadius: "8px", fontWeight: 600,
              background: m.role === "Admin" ? "rgba(45,212,191,0.1)" : m.role === "Caregiver" ? "rgba(56,189,248,0.1)" : m.role === "Assistente" ? "rgba(167,139,250,0.1)" : "rgba(148,163,184,0.08)",
              color: m.role === "Admin" ? "#2DD4BF" : m.role === "Caregiver" ? "#38BDF8" : m.role === "Assistente" ? "#A78BFA" : "#94A3B8",
            }}>{m.role}</span>
          </div>
        ))}
      </div>
      <div style={{ background: "rgba(30,41,59,0.7)", borderRadius: "20px", padding: "20px", border: "1px solid rgba(255,255,255,0.06)" }}>
        <h3 style={{ fontSize: "14px", color: "#CBD5E1", margin: "0 0 14px", fontWeight: 600 }}>Attività della cerchia</h3>
        {ACTIVITY.map((a, i) => (
          <div key={i} style={{ display: "flex", gap: "12px", padding: "12px 0", borderBottom: i < ACTIVITY.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "10px", flexShrink: 0, background: "rgba(45,212,191,0.08)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px" }}>{a.icon}</div>
            <div>
              <p style={{ fontSize: "13px", color: "#CBD5E1", margin: 0 }}><span style={{ color: "#2DD4BF", fontWeight: 600 }}>{a.from}</span> {a.action}</p>
              <p style={{ fontSize: "11px", color: "#475569", margin: "4px 0 0" }}>{a.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============ MAIN APP ============
export default function App() {
  const [screen, setScreen] = useState("home");
  const [selectedMember, setSelectedMember] = useState(null);
  const [activeTab, setActiveTab] = useState("home");

  const navigate = (s) => { setScreen(s); setActiveTab(s); };

  return (
    <div style={{
      maxWidth: "430px", margin: "0 auto", minHeight: "100vh", position: "relative",
      background: "linear-gradient(170deg, #0B1120 0%, #0F172A 40%, #0D1321 100%)",
      fontFamily: "'DM Sans', sans-serif", overflowX: "hidden",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&display=swap" rel="stylesheet" />

      {/* Status Bar */}
      <div style={{
        display: "flex", justifyContent: "space-between", padding: "12px 20px 0",
        fontSize: "13px", color: "#64748B", fontWeight: 600,
      }}>
        <span>12:38</span>
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
          <span style={{ fontSize: "11px" }}>●●●●○</span>
          <span style={{ fontSize: "11px" }}>WiFi</span>
          <span style={{ fontSize: "11px" }}>87%</span>
        </div>
      </div>

      {/* Content */}
      {screen === "home" && (
        <HomeScreen
          family={FAMILY}
          alerts={ALERTS_FEED}
          onSelectMember={(m) => { setSelectedMember(m); setScreen("member"); }}
          onNavigate={navigate}
        />
      )}
      {screen === "member" && selectedMember && (
        <MemberScreen member={selectedMember} onBack={() => { setScreen("home"); setActiveTab("home"); }} />
      )}
      {screen === "alerts" && <AlertsScreen />}
      {screen === "log" && <LogScreen />}
      {screen === "ai" && <AskAIScreen />}
      {screen === "family" && <FamilyShareScreen />}
      {screen === "emergency" && <EmergencyScreen />}

      {/* Bottom Tab Bar */}
      <div style={{
        position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
        width: "100%", maxWidth: "430px",
        background: "rgba(11,17,32,0.92)", backdropFilter: "blur(20px)",
        borderTop: "1px solid rgba(255,255,255,0.06)",
        display: "flex", justifyContent: "space-around", padding: "8px 0 24px",
        zIndex: 100,
      }}>
        {[
          { id: "home", icon: "🏠", label: "Home" },
          { id: "alerts", icon: "🔔", label: "Alert" },
          { id: "ai", icon: "✦", label: "AI" },
          { id: "family", icon: "👥", label: "Cerchia" },
          { id: "log", icon: "➕", label: "Registra" },
        ].map(tab => (
          <button key={tab.id} onClick={() => navigate(tab.id)} style={{
            background: "none", border: "none", cursor: "pointer", padding: "6px 12px",
            display: "flex", flexDirection: "column", alignItems: "center", gap: "4px",
          }}>
            <span style={{
              fontSize: tab.id === "ai" ? "22px" : "20px",
              filter: activeTab === tab.id ? "none" : "grayscale(1) opacity(0.5)",
              transition: "all 0.2s",
              color: tab.id === "ai" && activeTab === "ai" ? "#2DD4BF" : undefined,
            }}>{tab.icon}</span>
            <span style={{
              fontSize: "10px", fontWeight: 600,
              color: activeTab === tab.id ? "#2DD4BF" : "#475569",
              transition: "all 0.2s",
            }}>{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
