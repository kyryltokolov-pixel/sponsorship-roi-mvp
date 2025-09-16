'use client';

import React, { useMemo, useState, useCallback, useRef, useEffect } from 'react';

/* ============================================================
   Inline Global Styles (no external CSS, no frameworks)
   ============================================================ */
const GlobalStyles = () => (
  <style jsx global>{`
    :root{
      --bg:#0c0c0c; --fg:#fafafa; --muted:#a3a3a3; --line:rgba(255,255,255,0.12);
      --glass-bg:rgba(255,255,255,0.08); --glass-border:rgba(255,255,255,0.20);
    }
    *{box-sizing:border-box}
    html,body{height:100%}
    body{
      margin:0;color:var(--fg);
      background:
        radial-gradient(1200px 800px at 20% -20%, #1a1a1a, transparent),
        radial-gradient(1200px 800px at 120% 120%, #1f1f1f, transparent),
        var(--bg);
      font:14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;
    }
    .app{display:grid;grid-template-columns:260px 1fr;min-height:100vh}
    @media(max-width:900px){.app{grid-template-columns:1fr}}
    .sidebar{
      position:sticky;top:0;height:100vh;padding:18px;border-right:1px solid var(--line);
      background:linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01));
      backdrop-filter:blur(8px);
    }
    @media(max-width:900px){.sidebar{position:static;height:auto}}
    .brand{font-weight:700;letter-spacing:.2px;margin-bottom:4px}
    .muted{color:var(--muted)}
    .main{padding:22px 28px}
    .row{display:grid;gap:16px}
    .cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}
    .cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}
    .cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}
    @media(max-width:1200px){.cols-4{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:760px){.cols-3,.cols-2{grid-template-columns:1fr}}

    .glass{
      background:var(--glass-bg);
      border:1px solid var(--glass-border);
      border-radius:16px;
      backdrop-filter:blur(10px);
      box-shadow:0 10px 30px rgba(0,0,0,0.35);
    }
    .card-pad{padding:16px 18px}

    .btn{
      display:inline-flex;align-items:center;justify-content:center;gap:8px;
      border:1px solid var(--line);background:rgba(255,255,255,0.06);color:var(--fg);
      padding:10px 12px;border-radius:10px;cursor:pointer;
    }
    .btn:hover{background:rgba(255,255,255,0.10)}
    .btn.block{width:100%;justify-content:flex-start}

    .input,.select{
      width:100%;border:1px solid var(--line);background:rgba(255,255,255,0.06);
      color:var(--fg);border-radius:10px;padding:9px 11px;outline:none;
    }
    .input:focus,.select:focus{border-color:rgba(255,255,255,0.28)}

    .table-wrap{overflow-x:auto;border:1px solid var(--line);border-radius:14px}
    table{width:100%;min-width:1100px;border-collapse:collapse}
    th,td{text-align:left;padding:12px 14px;border-top:1px solid var(--line)}
    thead th{background:rgba(255,255,255,0.06);font-weight:600}

    .drop{
      border:1px dashed var(--line);border-radius:12px;padding:18px;text-align:center;
      background:rgba(255,255,255,0.04);
    }
    .drop.drag{background:rgba(255,255,255,0.08);border-color:rgba(255,255,255,0.3)}
    .kpi-label{color:var(--muted);font-size:12px}
    .kpi-value{font-weight:700;font-size:20px}
    .nav{display:grid;gap:8px;margin-top:12px}

    .chart-title{font-weight:600;margin-bottom:8px}
    .legend{display:flex;gap:12px;font-size:12px;color:var(--muted)}
    .legend > span{display:inline-flex;align-items:center;gap:6px}
    .swatch{display:inline-block;width:10px;height:10px;border-radius:2px;background:#a3a3a3}
  `}</style>
);

/* ============================================================
   Minimal UI atoms (no libraries)
   ============================================================ */
function Card({ className="", children, ...p }) {
  return <div className={`glass ${className}`} {...p}>{children}</div>;
}
function CardContent({ className="", children, ...p }) {
  return <div className={`card-pad ${className}`} {...p}>{children}</div>;
}
function Button({ className="", children, ...p }) {
  return <button className={`btn ${className}`} {...p}>{children}</button>;
}
function Input(props) { return <input className="input" {...props} />; }
function Select(props){ return <select className="select" {...props} />; }

/* ============================================================
   CSV parsing (built-in)
   ============================================================ */
function parseCSV(text) {
  const rows = [];
  let i = 0, field = '', row = [], inQuotes = false;
  const pushField = () => { row.push(field); field=''; };
  const pushRow = () => { rows.push(row); row=[]; };
  while (i < text.length) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i+1] === '"') { field += '"'; i+=2; continue; } // escaped quote
        inQuotes = false; i++; continue;
      }
      field += c; i++; continue;
    } else {
      if (c === '"') { inQuotes = true; i++; continue; }
      if (c === ',') { pushField(); i++; continue; }
      if (c === '\n') { pushField(); pushRow(); i++; continue; }
      if (c === '\r') { i++; continue; }
      field += c; i++; continue;
    }
  }
  pushField();
  if (row.length > 1 || (row.length === 1 && row[0] !== '')) pushRow();

  if (rows.length === 0) return { headers: [], data: [] };
  const headers = rows[0].map(h => (h||'').trim().toLowerCase());
  const data = rows.slice(1)
    .filter(r => r.some(cell => (cell||'').trim() !== ''))
    .map(r => {
      const obj = {};
      headers.forEach((h, idx) => { obj[h] = (r[idx] ?? '').trim(); });
      return obj;
    });
  return { headers, data };
}

/* ============================================================
   Helpers & Core logic
   ============================================================ */
const money = (n, ccy) => {
  const v = Number(n || 0);
  try {
    return new Intl.NumberFormat('en-GB', { style:'currency', currency: ccy||'GBP', maximumFractionDigits:0 }).format(v);
  } catch {
    return (ccy || '£') + String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
};
const pct = (n) => `${(Number(n||0)).toFixed(0)}%`;

const DEFAULT_ASSUMPTIONS = {
  cpc: 5, cpm: 120, scanToMql: 60, mqlToSql: 55, sqlToOpp: 30, avgDeal: 25000,
  overrideAll: false
};

const SEED_EVENTS = [
  { event_id: "EVT001", event_name: "Risk Expo London", sponsorship_cost: 30000,
    pre_impressions: 120000, pre_referrals: 350,
    booth_scans: 180, meetings_booked_pre: 40, meetings_held: 28,
    mqls: 90, sqls: 35, influenced_pipeline: 0
  },
  { event_id: "EVT002", event_name: "Cyber Forum Berlin", sponsorship_cost: 20000,
    pre_impressions: 80000, pre_referrals: 140,
    booth_scans: 120, meetings_booked_pre: 20, meetings_held: 16,
    mqls: 0, sqls: 0, influenced_pipeline: 150000
  },
  { event_id: "EVT003", event_name: "RegTech Summit", sponsorship_cost: 25000,
    pre_impressions: 60000, pre_referrals: 90,
    booth_scans: 100, meetings_booked_pre: 15, meetings_held: 12,
    mqls: 50, sqls: 18, influenced_pipeline: 0
  }
];

function computeRows(events, A) {
  return events.map(e => {
    const pre_media_value   = ((+e.pre_impressions || 0) / 1000) * (A.cpm || 0);
    const pre_traffic_value = (+e.pre_referrals || 0) * (A.cpc || 0);
    const pre_value = pre_media_value + pre_traffic_value;

    const orgMql = +e.mqls || 0;
    const orgSql = +e.sqls || 0;
    const orgOpp = +e.influenced_pipeline || 0; // currency

    const scans = +e.booth_scans || 0;
    const dMql = Math.round(scans * (A.scanToMql/100));
    const dSql = Math.round((dMql>0?dMql:orgMql) * (A.mqlToSql/100));
    const dOppCount = Math.round((dSql>0?dSql:orgSql) * (A.sqlToOpp/100));
    const dOppValue = dOppCount * (+A.avgDeal||0);

    const mqls_norm = A.overrideAll ? dMql : (orgMql>0 ? orgMql : dMql);
    const sqls_norm = A.overrideAll ? dSql : (orgSql>0 ? orgSql : dSql);
    const opportunities = A.overrideAll ? dOppValue : (orgOpp>0 ? orgOpp : dOppValue);

    const spend = +e.sponsorship_cost || 0;
    const roi_est = opportunities > 0 ? ((opportunities - spend) / opportunities) * 100 : 0;

    return { ...e, pre_value, mqls_norm, sqls_norm, opportunities, roi_est };
  });
}

function mergeEvents(existing, incomingRows) {
  const byId = new Map(existing.map(e => [String(e.event_id), { ...e }]));
  incomingRows.forEach(r => {
    const id = (r.event_id || '').toString().trim();
    if (!id) return;
    const getNum = (k) => {
      const v = r[k];
      if (v === undefined || v === null || v === '') return undefined;
      const n = Number(String(v).replace(/[^0-9.\-]/g, ''));
      return isNaN(n) ? undefined : n;
    };
    const patch = {
      event_id: r.event_id ?? undefined,
      event_name: r.event_name ?? undefined,
      sponsorship_cost: getNum('sponsorship_cost'),
      pre_impressions: getNum('pre_impressions'),
      pre_referrals: getNum('pre_referrals'),
      booth_scans: getNum('booth_scans'),
      meetings_booked_pre: getNum('meetings_booked_pre'),
      meetings_held: getNum('meetings_held'),
      mqls: getNum('mqls'),
      sqls: getNum('sqls'),
      influenced_pipeline: getNum('influenced_pipeline'),
    };
    const prev = byId.get(id) || {};
    byId.set(id, { ...prev, ...Object.fromEntries(Object.entries(patch).filter(([,v]) => v !== undefined)) });
  });
  return Array.from(byId.values());
}

/* ============================================================
   Upload widget (drag & drop + picker)
   ============================================================ */
function Upload({ onData }) {
  const [drag, setDrag] = useState(false);
  const onDrop = useCallback((e) => {
    e.preventDefault(); setDrag(false);
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    readCSV(file);
  }, []);
  const onPick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readCSV(file);
    e.target.value = '';
  };
  const readCSV = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const { data } = parseCSV(text);
      onData?.(data);
    };
    reader.onerror = () => alert('Failed to read file.');
    reader.readAsText(file);
  };

  return (
    <div
      className={`drop ${drag ? 'drag' : ''}`}
      onDragOver={(e)=>{e.preventDefault(); setDrag(true);}}
      onDragLeave={()=>setDrag(false)}
      onDrop={onDrop}
    >
      <div style={{fontWeight:600, marginBottom:8}}>Upload organiser CSV</div>
      <div className="muted" style={{marginBottom:10}}>
        Drag & drop or click to select a file. Expected headers:<br/>
        <code style={{fontSize:12}}>
          event_id, event_name, sponsorship_cost, pre_impressions, pre_referrals, booth_scans, meetings_booked_pre, meetings_held, mqls, sqls, influenced_pipeline
        </code>
      </div>
      <label className="btn" style={{cursor:'pointer'}}>
        Choose file
        <input type="file" accept=".csv,text/csv" style={{display:'none'}} onChange={onPick}/>
      </label>
    </div>
  );
}

/* ============================================================
   Simple responsive charts (pure SVG, monochrome)
   ============================================================ */
function useSize() {
  const ref = useRef(null);
  const [size, setSize] = useState({ w: 600, h: 240 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setSize({ w: el.clientWidth || 600, h: el.clientHeight || 240 });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size];
}

function BarChartMono({ data, valueKey = 'value', labelKey = 'label', percent = false }) {
  const [ref, { w, h }] = useSize();
  const pad = { t: 12, r: 12, b: 38, l: 36 };
  const cw = Math.max(0, w - pad.l - pad.r);
  const ch = Math.max(0, h - pad.t - pad.b);
  const max = Math.max(1, ...data.map(d => +d[valueKey] || 0));
  const bw = cw / Math.max(1, data.length);
  const fmt = (v) => percent ? `${Math.round(v)}%` : Math.round(v).toLocaleString();

  return (
    <div ref={ref} style={{ width: '100%', height: '260px' }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Bar chart">
        {/* axes */}
        <line x1={pad.l} y1={pad.t} x2={pad.l} y2={pad.t+ch} stroke="rgba(255,255,255,0.25)" />
        <line x1={pad.l} y1={pad.t+ch} x2={pad.l+cw} y2={pad.t+ch} stroke="rgba(255,255,255,0.25)" />
        {/* bars */}
        {data.map((d, i) => {
          const v = +d[valueKey] || 0;
          const bh = max ? (v / max) * ch : 0;
          const x = pad.l + i*bw + bw*0.15;
          const y = pad.t + (ch - bh);
          const barW = bw*0.7;
          return (
            <g key={i}>
              <rect x={x} y={y} width={barW} height={bh} fill="#e5e7eb" />
              {/* label */}
              <text x={x + barW/2} y={pad.t+ch+14} fontSize="11" fill="#e5e7eb" textAnchor="middle">
                {(d[labelKey]||'').slice(0,18)}
              </text>
              {/* value */}
              <text x={x + barW/2} y={y-4} fontSize="11" fill="#a3a3a3" textAnchor="middle">
                {fmt(v)}
              </text>
            </g>
          );
        })}
        {/* max tick */}
        <text x={8} y={pad.t+8} fontSize="11" fill="#a3a3a3">{fmt(max)}</text>
      </svg>
    </div>
  );
}

function GroupedBarsMono({ data, s1Key, s2Key, labelKey, s1Name, s2Name }) {
  const [ref, { w, h }] = useSize();
  const pad = { t: 12, r: 12, b: 38, l: 36 };
  const cw = Math.max(0, w - pad.l - pad.r);
  const ch = Math.max(0, h - pad.t - pad.b);
  const max = Math.max(1, ...data.flatMap(d => [ +d[s1Key]||0, +d[s2Key]||0 ]));
  const bw = cw / Math.max(1, data.length);
  const colors = ["#e5e7eb", "#a3a3a3"];
  const fmt = (v) => Math.round(v).toLocaleString();

  return (
    <div ref={ref} style={{ width: '100%', height: '260px' }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Grouped bar chart">
        <line x1={pad.l} y1={pad.t} x2={pad.l} y2={pad.t+ch} stroke="rgba(255,255,255,0.25)" />
        <line x1={pad.l} y1={pad.t+ch} x2={pad.l+cw} y2={pad.t+ch} stroke="rgba(255,255,255,0.25)" />
        {data.map((d, i) => {
          const x0 = pad.l + i*bw + bw*0.1;
          const gW = bw*0.8;
          const barW = gW/2 - 4;
          const v1 = +d[s1Key]||0, v2 = +d[s2Key]||0;
          const h1 = max ? (v1/max)*ch : 0;
          const h2 = max ? (v2/max)*ch : 0;
          const y1 = pad.t + (ch - h1);
          const y2 = pad.t + (ch - h2);
          return (
            <g key={i}>
              <rect x={x0}         y={y1} width={barW} height={h1} fill={colors[0]} />
              <rect x={x0+barW+8}  y={y2} width={barW} height={h2} fill={colors[1]} />
              <text x={x0+gW/2} y={pad.t+ch+14} fontSize="11" fill="#e5e7eb" textAnchor="middle">
                {(d[labelKey]||'').slice(0,18)}
              </text>
            </g>
          );
        })}
        {/* legend */}
        <g>
          <rect x={pad.l+450} y={pad.t} width="10" height="10" fill={colors[0]} />
          <text x={pad.l+466} y={pad.t+10} fontSize="11" fill="#a3a3a3">{s1Name}</text>
          <rect x={pad.l+330} y={pad.t} width="10" height="10" fill={colors[1]} />
          <text x={pad.l+346} y={pad.t+10} fontSize="11" fill="#a3a3a3">{s2Name}</text>
        </g>
        <text x={8} y={pad.t+8} fontSize="11" fill="#a3a3a3">{fmt(max)}</text>
      </svg>
    </div>
  );
}

/* ============================================================
   Main Page
   ============================================================ */
export default function Page() {
  const [section, setSection] = useState('dashboard'); // dashboard | events | settings
  const [ccy, setCcy] = useState('GBP');               // moved to Settings
  const [ass, setAss] = useState({ ...DEFAULT_ASSUMPTIONS });
  const [events, setEvents] = useState([...SEED_EVENTS]);
  const [selectedId, setSelectedId] = useState(SEED_EVENTS[0].event_id);

  const rows = useMemo(()=> computeRows(events, ass), [events, ass]);
  const current = rows.find(r => r.event_id === selectedId) || rows[0];

  const totals = useMemo(() => {
    const spend = rows.reduce((a, r) => a + (+r.sponsorship_cost || 0), 0);
    const pre   = rows.reduce((a, r) => a + (+r.pre_value || 0), 0);
    const opps  = rows.reduce((a, r) => a + (+r.opportunities || 0), 0);
    const roi   = opps > 0 ? ((opps - spend) / opps) * 100 : 0;
    return { spend, pre, opps, roi };
  }, [rows]);

  const currentRaw = events.find(e => e.event_id === (current?.event_id || '')) || events[0];

  const handleUpload = (dataRows) => {
    setEvents(prev => mergeEvents(prev, dataRows)); // merges by event_id
  };

  const NavButton = ({ label, active, onClick }) => (
    <Button className="block" onClick={onClick} style={{background: active ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.06)'}}>
      {label}
    </Button>
  );

  return (
    <>
      <GlobalStyles />
      <div className="app">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="brand">Sponsorship ROI Intelligence - MVP</div>
          <div className="nav">
            <NavButton label="Dashboard" active={section==='dashboard'} onClick={()=>setSection('dashboard')} />
            <NavButton label="Events"    active={section==='events'}    onClick={()=>setSection('events')} />
            <NavButton label="Settings"  active={section==='settings'}  onClick={()=>setSection('settings')} />
          </div>
        </aside>

        {/* Main */}
        <main className="main">
          {section === 'dashboard' && (
            <>
              {/* KPIs */}
              <div className="row cols-4" style={{marginBottom:16}}>
                <Card><CardContent><div className="kpi-label">Total Spend</div><div className="kpi-value">{totals.spend?money(totals.spend, ccy):'—'}</div></CardContent></Card>
                <Card><CardContent><div className="kpi-label">Opportunities</div><div className="kpi-value">{totals.opps?money(totals.opps, ccy):'—'}</div></CardContent></Card>
                <Card><CardContent><div className="kpi-label">Pre-event Media Value</div><div className="kpi-value">{totals.pre?money(totals.pre, ccy):'—'}</div></CardContent></Card>
                <Card><CardContent><div className="kpi-label">ROI (est.)</div><div className="kpi-value">{totals.opps?pct(totals.roi):'—'}</div></CardContent></Card>
              </div>

              {/* Charts (returned) */}
              <div className="row cols-2" style={{marginBottom:16}}>
                <Card>
                  <CardContent>
                    <div className="chart-title">ROI by Event</div>
                    <BarChartMono
                      percent
                      data={rows.map(r => ({ label: r.event_name, value: Math.max(0, r.roi_est || 0) }))}
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardContent>
                    <div className="chart-title">Opportunities & Pre-event Value</div>
                    <GroupedBarsMono
                      data={rows.map(r => ({ label: r.event_name, s1: r.opportunities || 0, s2: r.pre_value || 0 }))}
                      s1Key="s1" s2Key="s2" labelKey="label"
                      s1Name="Opportunities" s2Name="Pre-event Value"
                    />
                  </CardContent>
                </Card>
              </div>

              {/* Overview table */}
              <Card><CardContent>
                <div style={{fontWeight:600, marginBottom:8}}>Overview</div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Event</th><th>Spend</th><th>Pre Impr.</th><th>Pre Value</th>
                        <th>Booth Scans</th><th>Meetings (Booked → Held)</th>
                        <th>MQLs</th><th>SQLs</th><th>Opportunities</th><th>ROI (est.)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map(r => (
                        <tr key={r.event_id}>
                          <td><strong>{r.event_name}</strong></td>
                          <td>{money(r.sponsorship_cost, ccy)}</td>
                          <td>{(r.pre_impressions || 0).toLocaleString()}</td>
                          <td>{money(r.pre_value, ccy)}</td>
                          <td>{r.booth_scans || '—'}</td>
                          <td>{(r.meetings_booked_pre || '—')} → {(r.meetings_held || '—')}</td>
                          <td>{r.mqls_norm || '—'}</td>
                          <td>{r.sqls_norm || '—'}</td>
                          <td>{money(r.opportunities, ccy)}</td>
                          <td>{pct(r.roi_est)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Override toggle BELOW the overview table (as requested) */}
                <div style={{marginTop:14}}>
                  <label className="muted">
                    <input
                      type="checkbox"
                      checked={ass.overrideAll}
                      onChange={(e)=>setAss({...ass, overrideAll: e.target.checked})}
                    />{' '}
                    Override MQL/SQL/Opportunities with assumptions
                  </label>
                </div>
              </CardContent></Card>
            </>
          )}

          {section === 'events' && current && (
            <>
              {/* Event controls (kept here — NOT in dashboard) */}
              <div className="row cols-3" style={{marginBottom:16}}>
                <Card><CardContent>
                  <div className="muted">Select event</div>
                  <Select value={current.event_id} onChange={e=>setSelectedId(e.target.value)}>
                    {events.map(e => <option key={e.event_id} value={e.event_id}>{e.event_name}</option>)}
                  </Select>
                </CardContent></Card>
                <Card><CardContent>
                  <div className="muted">Spend for this event ({ccy})</div>
                  <Input
                    type="number"
                    value={events.find(e=>e.event_id===current.event_id)?.sponsorship_cost ?? 0}
                    onChange={(e)=>{
                      const v = +e.target.value || 0;
                      setEvents(prev => prev.map(ev => ev.event_id === current.event_id ? { ...ev, sponsorship_cost: v } : ev));
                    }}
                  />
                </CardContent></Card>
                <Card><CardContent>
                  <div className="muted">Avg deal (assumption)</div>
                  <Input type="number" value={ass.avgDeal} onChange={e=>setAss({...ass, avgDeal:+e.target.value||0})}/>
                </CardContent></Card>
              </div>

              <div className="row cols-2" style={{marginBottom:16}}>
                <Card><CardContent>
                  <div style={{fontWeight:600, marginBottom:8}}>Pre-event</div>
                  <div className="row cols-3">
                    <div><div className="kpi-label">Pre Impr.</div><div className="kpi-value">{(current.pre_impressions || 0).toLocaleString()}</div></div>
                    <div><div className="kpi-label">Pre Value</div><div className="kpi-value">{money(current.pre_value, ccy)}</div></div>
                    <div><div className="kpi-label">Referrals</div><div className="kpi-value">{(current.pre_referrals || 0).toLocaleString()}</div></div>
                  </div>
                </CardContent></Card>

                <Card><CardContent>
                  <div style={{fontWeight:600, marginBottom:8}}>During</div>
                  <div className="row cols-3">
                    <div><div className="kpi-label">Booth Scans</div><div className="kpi-value">{current.booth_scans || '—'}</div></div>
                    <div><div className="kpi-label">Meetings (Booked→Held)</div><div className="kpi-value">{(current.meetings_booked_pre||'—')} → {(current.meetings_held||'—')}</div></div>
                    <div><div className="kpi-label">Spend</div><div className="kpi-value">{money(current.sponsorship_cost, ccy)}</div></div>
                  </div>
                </CardContent></Card>
              </div>

              <div className="row cols-3">
                <Card><CardContent>
                  <div style={{fontWeight:600, marginBottom:8}}>Post-event</div>
                  <div className="row cols-3">
                    <div><div className="kpi-label">MQLs</div><div className="kpi-value">{current.mqls_norm || 0}</div></div>
                    <div><div className="kpi-label">SQLs</div><div className="kpi-value">{current.sqls_norm || 0}</div></div>
                    <div><div className="kpi-label">Opportunities</div><div className="kpi-value">{money(current.opportunities, ccy)}</div></div>
                  </div>
                  <div className="muted" style={{marginTop:8}}>ROI (est.) = (Opportunities − Spend) ÷ Opportunities</div>
                </CardContent></Card>

                <Card><CardContent>
                  <div style={{fontWeight:600, marginBottom:8}}>Top Accounts (placeholder)</div>
                  <div className="muted">Add in your next iteration.</div>
                </CardContent></Card>

                <Card><CardContent>
                  <div style={{fontWeight:600, marginBottom:8}}>Data completeness</div>
                  <div className="muted">Shown in full product; omitted here for brevity.</div>
                </CardContent></Card>
              </div>
            </>
          )}

          {section === 'settings' && (
            <div className="row cols-2">
              <Card><CardContent>
                <div style={{fontWeight:600, marginBottom:8}}>Currency</div>
                <Select value={ccy} onChange={e=>setCcy(e.target.value)}>
                  <option>GBP</option><option>USD</option><option>EUR</option>
                </Select>
                <div className="muted" style={{marginTop:8}}>
                  Currency affects how Spend, Pre-event Value, and Opportunities totals are formatted.
                </div>
              </CardContent></Card>

              <Card><CardContent>
                <div style={{fontWeight:600, marginBottom:8}}>Assumptions</div>
                <div className="row cols-3">
                  <div><div className="muted">CPC</div><Input type="number" value={ass.cpc} onChange={e=>setAss({...ass, cpc:+e.target.value||0})} /></div>
                  <div><div className="muted">CPM</div><Input type="number" value={ass.cpm} onChange={e=>setAss({...ass, cpm:+e.target.value||0})} /></div>
                  <div><div className="muted">Avg deal (per Opp.)</div><Input type="number" value={ass.avgDeal} onChange={e=>setAss({...ass, avgDeal:+e.target.value||0})} /></div>
                  <div><div className="muted">SQL → Opportunity %</div><Input type="number" value={ass.sqlToOpp} onChange={e=>setAss({...ass, sqlToOpp:+e.target.value||0})} /></div>
                  <div><div className="muted">Scan → MQL %</div><Input type="number" value={ass.scanToMql} onChange={e=>setAss({...ass, scanToMql:+e.target.value||0})} /></div>
                  <div><div className="muted">MQL → SQL %</div><Input type="number" value={ass.mqlToSql} onChange={e=>setAss({...ass, mqlToSql:+e.target.value||0})} /></div>
                </div>
                <div className="muted" style={{marginTop:8}}>
                  These are used when “Override with assumptions” is enabled on the Dashboard.
                </div>
              </CardContent></Card>

              <Card className="col-span-2"><CardContent>
                <div style={{fontWeight:600, marginBottom:8}}>Data Upload</div>
                <Upload onData={handleUpload}/>
                <div className="muted" style={{marginTop:10}}>
                  Upload merges by <b>event_id</b>. Headers are case-insensitive.
                </div>
                <div style={{marginTop:12}}>
                  <Button onClick={()=>{
                    const hdr = "event_id,event_name,sponsorship_cost,pre_impressions,pre_referrals,booth_scans,meetings_booked_pre,meetings_held,mqls,sqls,influenced_pipeline\n";
                    const blob = new Blob([hdr], { type: "text/csv;charset=utf-8" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url; a.download = "organiser_template.csv"; a.click();
                    URL.revokeObjectURL(url);
                  }}>
                    Download CSV Template
                  </Button>
                </div>
              </CardContent></Card>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
