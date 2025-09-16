'use client';

import React, { useMemo, useState, useCallback, useRef, useEffect } from 'react';
const LS_KEY = 'roi-mvp:v1';

function loadPersisted() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch { return null; }
}

function persistState(partial) {
  try {
    const current = loadPersisted() || {};
    localStorage.setItem(LS_KEY, JSON.stringify({ ...current, ...partial }));
  } catch {}
}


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
    .row{display:grid;gap:40px;margin-bottom: 14px;}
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

    .card-attention{
      background-color:rgba(255,255,255,0.06);; /* Tailwind amber-100 */
      border: 2px solid rgba(255, 96, 48, 0.41); /* amber with transparency */
    }    

    .table-wrap{overflow-x:auto;border:1px solid var(--line);border-radius:14px}
    table{width:100%;min-width:1100px;border-collapse:collapse}
    th,td{text-align:left;padding:12px 14px;border-top:1px solid var(--line)}
    thead th{background:rgba(255,255,255,0.06);font-weight:600}

    .subhead{font-weight:700;font-size:16px;margin:4px 0 12px}
    .form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
    @media(max-width:900px){.form-grid{grid-template-columns:1fr}}
    .field{display:flex;flex-direction:column;gap:6px}
    .label{font-weight:600;font-size:12px;color:var(--muted)}
    .help{font-size:12px;color:var(--muted)}
    .hr{height:1px;background:var(--line);margin:12px 0}
    .badges{display:flex;gap:8px;flex-wrap:wrap}
    .badge{font-size:11px;color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:2px 8px;background:rgba(255,255,255,0.06)}
    .upload-tile{display:flex;align-items:center;justify-content:space-between;border:1px dashed var(--line);border-radius:10px;padding:10px 12px;background:rgba(255,255,255,0.04)}
    .tags{display:flex;flex-wrap:wrap;gap:6px;padding:6px;border:1px solid var(--line);border-radius:10px;background:rgba(255,255,255,0.06)}
    .tag{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:999px;padding:4px 8px}
    .tag button{background:transparent;border:none;color:var(--muted);cursor:pointer}
    .tags input{flex:1;min-width:120px;border:0;background:transparent;color:var(--fg);outline:none;padding:4px}
    .preview-line{display:flex;gap:10px;align-items:center;font-size:12px;color:var(--muted)}
    .preview-dot{width:6px;height:6px;border-radius:999px;background:#a3a3a3}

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

    /* Pills for Pre • During • Post control in Events */
    .pills{display:flex;flex-wrap:wrap;gap:8px}
    .pill{
      padding:8px 12px;border:1px solid var(--line);border-radius:999px;
      background:rgba(255,255,255,0.06);color:var(--fg);cursor:pointer;
      user-select:none;
    }
    .pill.active{background:rgba(255,255,255,0.14)}
    .acc-h{
      display:flex;align-items:center;justify-content:space-between;cursor:pointer;
      padding:8px 0;font-weight:600;
    }
  `}</style>
);

/* ============================================================
   Minimal UI atoms (no libraries)
   ============================================================ */
function Card({ className="", children, ...p }) {
  return <div className={`glass ${className}`} {...p}>{children}</div>;
}
function TagInput({ value=[], onChange, placeholder="Type and press Enter" }) {
  const [input, setInput] = React.useState("");
  const commit = () => {
    const v = input.trim();
    if (!v) return;
    const next = [...value, v];
    onChange?.(next);
    setInput("");
  };
  const onKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") { e.preventDefault(); commit(); }
    if (e.key === "Backspace" && !input && value.length) {
      const next = value.slice(0, -1);
      onChange?.(next);
    }
  };
  const remove = (i) => {
    const next = value.filter((_,idx)=> idx!==i);
    onChange?.(next);
  };
  return (
    <div className="tags">
      {value.map((t,i)=>(
        <span key={i} className="tag">
          {t}
          <button onClick={()=>remove(i)} aria-label={`remove ${t}`}>×</button>
        </span>
      ))}
      <input
        value={input}
        onChange={e=>setInput(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
      />
    </div>
  );
}
function CardContent({ className="", children, ...p }) {
  return <div className={`card-pad ${className}`} {...p}>{children}</div>;
}

import { createPortal } from 'react-dom';

function ManageEventsModal({ open, onClose, events, onRemove, onAdd }) {
  const [name, setName] = React.useState('');
  const [date, setDate] = React.useState('');
  const [confirmId, setConfirmId] = React.useState(null);

  const btn = { border:'1px solid var(--line)', borderRadius:8, padding:'6px 10px', cursor:'pointer' };

  if (!open) return null;

  const handleConfirmRemove = () => {
    const id = confirmId;
    if (!id) return;
    try { onRemove(id); }
    finally {
      setConfirmId(null); // close small confirm
    }
  };

  return createPortal(
    <div
      style={{
        position:'fixed', inset:0, background:'rgba(0,0,0,0.6)',
        display:'flex', alignItems:'center', justifyContent:'center', zIndex:10000
      }}
      onClick={() => { if (!confirmId) onClose(); }}
    >
      <div
        onClick={(e)=>e.stopPropagation()}
        style={{
          width:'min(680px, 92vw)', maxHeight:'80vh', overflow:'auto',
          background:'#0f1115', border:'1px solid var(--line)',
          borderRadius:16, padding:16, boxShadow:'0 20px 60px rgba(0,0,0,0.5)', position:'relative'
        }}
      >
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
          <h3 style={{margin:0,fontWeight:600}}>Manage Events</h3>
          <button onClick={onClose} style={{...btn, background:'transparent', color:'var(--fg)'}}>Close</button>
        </div>

        {/* List */}
        <div style={{border:'1px solid var(--line)',borderRadius:12,overflow:'hidden',marginBottom:12}}>
          <div style={{display:'grid',gridTemplateColumns:'1fr 140px 120px',background:'rgba(255,255,255,0.06)'}}>
            <div style={{padding:10,fontWeight:600}}>Event</div>
            <div style={{padding:10,fontWeight:600}}>Date</div>
            <div style={{padding:10,fontWeight:600,textAlign:'right'}}>Actions</div>
          </div>
          {(events||[]).length === 0 ? (
            <div style={{padding:12, textAlign:'center', color:'var(--muted)'}}>No events yet.</div>
          ) : (
            events.map(e=>(
              <div key={e.event_id} style={{display:'grid',gridTemplateColumns:'1fr 140px 120px',alignItems:'center',borderTop:'1px solid var(--line)'}}>
                <div style={{padding:10, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{e.event_name}</div>
                <div style={{padding:10}}>{e.event_date || '—'}</div>
                <div style={{padding:10, textAlign:'right'}}>
                  <button onClick={()=>setConfirmId(e.event_id)} style={{...btn, background:'rgba(255,255,255,0.06)', color:'var(--fg)'}}>
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add new event */}
        <div style={{display:'grid',gridTemplateColumns:'1fr 160px 120px',gap:8}}>
          <input
            placeholder="Event name"
            value={name}
            onChange={e=>setName(e.target.value)}
            style={{border:'1px solid var(--line)',borderRadius:10,background:'transparent',color:'var(--fg)',padding:'8px'}}
          />
          <input
            type="date"
            value={date}
            onChange={e=>setDate(e.target.value)}
            style={{border:'1px solid var(--line)',borderRadius:10,background:'transparent',color:'var(--fg)',padding:'8px'}}
          />
          <button
            onClick={()=>{
              if (!name.trim()) return;
              onAdd({ name: name.trim(), date });
              setName(''); setDate('');
            }}
            style={{...btn, background:'rgba(255,255,255,0.06)', color:'var(--fg)'}}
          >
            Add event
          </button>
        </div>

        {/* Confirm Remove */}
        {confirmId && (
          <div
            style={{position:'absolute', inset:0, background:'rgba(0,0,0,0.55)', display:'flex', alignItems:'center', justifyContent:'center'}}
            onClick={()=>setConfirmId(null)}
          >
            <div
              onClick={e=>e.stopPropagation()}
              style={{width:'min(440px, 92vw)', background:'#121418', border:'1px solid var(--line)', borderRadius:12, padding:16, boxShadow:'0 12px 40px rgba(0,0,0,0.45)'}}
            >
              <div style={{fontWeight:600, marginBottom:8}}>Remove event?</div>
              <div style={{color:'var(--muted)', fontSize:14, marginBottom:16}}>
                Once removed, event data cannot be restored.
              </div>
              <div style={{display:'flex', justifyContent:'flex-end', gap:8}}>
                <button onClick={()=>setConfirmId(null)} style={{...btn, background:'transparent', color:'var(--fg)'}}>Cancel</button>
                <button onClick={handleConfirmRemove} style={{...btn, background:'#7f1d1d', color:'#fff', borderColor:'#7f1d1d'}}>Confirm</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

function AttendeesTable({ data, onEdit, onQuickAction, ownerOptions = [], onUploadCsv, onAnalyse }) {
  const fileRef = React.useRef(null);

  // ---- Helpers for ownership checks ----
  function hasOwner(p){
    const v = (p?.owner ?? '').trim();
    return v && v !== '—';
  }

  // ---- KPI cards (computed on the whole current event, not filtered) ----
  const attendeeStats = React.useMemo(() => {
    const rows = data || [];
    const totalICP = rows.filter(r => !!r.icp).length;
    const icpNoOwner = rows.filter(r => r.icp && !hasOwner(r)).length;
    const icpOwnerNotContacted = rows.filter(r => r.icp && hasOwner(r) && !r.contacted).length;
    return { totalICP, icpNoOwner, icpOwnerNotContacted };
  }, [data]);
    // ---------- Filters ----------
  const [filters, setFilters] = React.useState({
    q: '',
    owner: '',
    icp: 'all',            // 'all' | 'yes' | 'no'
    tier: 'all',           // 'all' | '1' | '2' | '3'
    contacted: 'all',
    meetingBooked: 'all',
    meetingHeld: 'all',
    pipeline: 'all',
    boothScan: 'all',
    demoWatched: 'all',
    // new convenience flags used by the cards
    noOwner: false,            // show only ICPs with no owner
    ownerNotContacted: false,  // show only ICPs with owner && not contacted
  });

  function triOk(value, key){
    const mode = filters[key]; // 'all'|'yes'|'no'
    if (mode === 'all') return true;
    return (!!value) === (mode === 'yes');
  }

  const filteredData = React.useMemo(() => {
    const q = (filters.q || '').toLowerCase();
    const ownerQ = (filters.owner || '').toLowerCase();

    return (data || []).filter(p => {
      if (!triOk(p.icp, 'icp')) return false;
      if (!triOk(p.contacted, 'contacted')) return false;
      if (!triOk(p.meetingBooked, 'meetingBooked')) return false;
      if (!triOk(p.meetingHeld, 'meetingHeld')) return false;
      if (!triOk(p.pipeline, 'pipeline')) return false;
      if (!triOk(p.boothScan, 'boothScan')) return false;
      if (!triOk(p.demoWatched, 'demoWatched')) return false;

      if (filters.tier !== 'all') {
        const tierStr = String(p.icpTier || 0);
        if (tierStr !== filters.tier) return false;
      }

      if (ownerQ) {
        const own = String(p.owner || '').toLowerCase();
        if (!own.includes(ownerQ)) return false;
      }

      if (q) {
        const hay = [
          p.firstName, p.lastName, p.company, p.title, p.country, p.industry, p.owner
        ].map(x => String(x || '').toLowerCase()).join(' ');
        if (!hay.includes(q)) return false;
      }
            // Card-driven convenience filters
      if (filters.noOwner) {
        // Only ICPs without owner
        if (!(p.icp && !hasOwner(p))) return false;
      }
      if (filters.ownerNotContacted) {
        // Only ICPs with owner assigned but not contacted
        if (!(p.icp && hasOwner(p) && !p.contacted)) return false;
      }

      return true;
    });
  }, [data, filters]);

  function clearFilters(){
    setFilters({
      q: '',
      owner: '',
      icp: 'all',
      tier: 'all',
      contacted: 'all',
      meetingBooked: 'all',
      meetingHeld: 'all',
      pipeline: 'all',
      boothScan: 'all',
      demoWatched: 'all',
      noOwner: false,
      ownerNotContacted: false,
    });
  }


  // Inline-edit state (JS — no TypeScript)
  const [editing, setEditing] = React.useState(null);  // { row, field } | null
  const [draft, setDraft] = React.useState('');
  const [dirty, setDirty] = React.useState(() => new Set()); // keys like "row:field"

  // Toggle pill
  const Toggle = ({ value, onChange, title }) => (
    <button
      title={title}
      onClick={() => onChange(!value)}
      style={{
        minWidth: 36, padding: '4px 8px',
        border: '1px solid var(--line)', borderRadius: 8,
        background: value ? 'rgba(16,185,129,0.18)' : 'rgba(239,68,68,0.12)',
        color: value ? '#10b981' : '#ef4444', fontWeight: 700, cursor: 'pointer'
      }}
    >
      {value ? '✔' : '✘'}
    </button>
  );

  // Order of text-editable fields for Tab navigation
  const TEXT_FIELDS = [
    'firstName','lastName','title','company','country','industry','owner'
  ];

  function keyFor(row, field){ return `${row}:${field}`; }

  function startEdit(row, field, current){
    setEditing({ row, field });
    setDraft(current ?? '');
    // mark as dirty on change (not on open)
  }

  function cancelEdit(){
    setEditing(null);
    setDraft('');
  }

  function commitEdit(row, field){
    const currentRow = (data && data[row]) || {};
    const value = draft;
    // no-op if unchanged
    if (((currentRow && (currentRow[field] ?? '')) === value)) {
      cancelEdit();
      return;
    }
    onEdit && onEdit(row, { [field]: value });
    setDirty(prev => {
      const n = new Set(prev);
      n.delete(keyFor(row, field));
      return n;
    });
    cancelEdit();
  }

  // Move to next/prev text field after commit (same row)
  function moveFocus(row, field, dir){
    const idx = TEXT_FIELDS.indexOf(field);
    if (idx === -1) return;
    const nextIdx = Math.min(TEXT_FIELDS.length - 1, Math.max(0, idx + dir));
    const nextField = TEXT_FIELDS[nextIdx];
    const nextValue = ((data && data[row]) || {})[nextField] ?? '';
    setEditing({ row, field: nextField });
    setDraft(String(nextValue ?? ''));
  }

  // === Inline text cell ===
  function InlineTextCell({ row, field, value, placeholder }){
    const isEditing = editing && editing.row === row && editing.field === field;
    const dirtyKey = keyFor(row, field);
    return (
      <div
        style={{ position:'relative' }}
        onClick={() => { if (!isEditing) startEdit(row, field, value || ''); }}
      >
        {!isEditing ? (
          <>
            <span style={{ cursor:'text' }}>{value || '—'}</span>
            {dirty.has(dirtyKey) && (
              <span style={{
                position:'absolute', right:2, top:2, width:6, height:6,
                borderRadius:999, background:'#f59e0b'
              }} />
            )}
          </>
        ) : (
          <input
            className="input"
            value={draft}
            placeholder={placeholder}
            autoFocus
            onChange={e=>{
              setDraft(e.target.value);
              setDirty(prev => new Set(prev).add(dirtyKey));
            }}
            onBlur={()=>commitEdit(row, field)}
            onKeyDown={e=>{
              if (e.key === 'Enter' || e.key === 'Tab') {
                e.preventDefault();
                commitEdit(row, field);
                moveFocus(row, field, e.shiftKey ? -1 : 1);
              } else if (e.key === 'Escape') {
                e.preventDefault();
                cancelEdit();
              }
            }}
            style={{ padding:'6px 8px', fontSize:13 }}
          />
        )}
      </div>
    );
  }

  // === Inline owner (typeahead via datalist) ===
  function InlineOwnerCell({ row, value, options }){
    const field = 'owner';
    const isEditing = editing && editing.row === row && editing.field === field;
    const id = React.useId();
    const dirtyKey = keyFor(row, field);

    return (
      <div
        style={{ position:'relative' }}
        onClick={() => { if (!isEditing) startEdit(row, field, value || ''); }}
      >
        {!isEditing ? (
          <>
            <span style={{ cursor:'text' }}>{value || '—'}</span>
            {dirty.has(dirtyKey) && (
              <span style={{
                position:'absolute', right:2, top:2, width:6, height:6,
                borderRadius:999, background:'#f59e0b'
              }} />
            )}
          </>
        ) : (
          <>
            <input
              list={id}
              className="input"
              value={draft}
              autoFocus
              onChange={e=>{
                setDraft(e.target.value);
                setDirty(prev => new Set(prev).add(dirtyKey));
              }}
              onBlur={()=>commitEdit(row, field)}
              onKeyDown={e=>{
                if (e.key === 'Enter' || e.key === 'Tab') {
                  e.preventDefault();
                  commitEdit(row, field);
                  moveFocus(row, field, e.shiftKey ? -1 : 1);
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  cancelEdit();
                }
              }}
              placeholder="Owner"
              style={{ padding: '6px 8px', fontSize: 13 }}
            />
            <datalist id={id}>
              {options.map((o, i) => <option key={i} value={o} />)}
            </datalist>
          </>
        )}
      </div>
    );
  }

  // ======= UI (header + table) =======
  return (
    <div style={{ marginTop: 20 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <h3 style={{ fontWeight: 600, margin: 0 }}>Attendees</h3>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          {/* Undo (last change) */}
          <button
            className="btn"
            onClick={() => onQuickAction && onQuickAction('__UNDO__')}
            style={{ padding: "6px 12px", fontSize: 13 }}
            title="Undo last change"
          >
            Undo
          </button>
          <button
            className="btn"
            onClick={() => onAnalyse?.()}
            style={{ padding: "6px 12px", fontSize: 13 }}
            title="Use AI to classify ICP and fill reasons"
          >
            Analyse
          </button>

          {/* Upload CSV */}
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = e.target.files && e.target.files[0];
              if (f && onUploadCsv) onUploadCsv(f);
              if (e.target) e.target.value = '';
            }}
          />
          <button
            onClick={() => fileRef.current && fileRef.current.click()}
            style={{
              padding: "6px 14px", borderRadius: "8px", border: "1px solid var(--line)",
              background: "rgba(255,255,255,0.06)", color: "var(--fg)", fontSize: 13, cursor: "pointer"
            }}
          >
            Upload CSV
          </button>
        </div>
      </div>
            {/* ICP action cards */}
      <div style={{
        display:'grid',
        gridTemplateColumns:'repeat(3, minmax(0,1fr))',
        gap:8,
        marginBottom:10
      }}>
        {/* Total ICPs */}
        <div className="glass" style={{borderRadius:12}}>
          <div className="card-pad" style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
            <div>
              <div className="kpi-label">ICP contacts</div>
              <div className="kpi-value">{attendeeStats.totalICP}</div>
            </div>
            <button
              className="btn"
              onClick={() => setFilters(f => ({
                ...f,
                icp: 'yes',
                tier: 'all',
                noOwner: false,
                ownerNotContacted: false,
              }))}
              style={{padding:'6px 10px', fontSize:12}}
            >
              Filter
            </button>
          </div>
        </div>

        {/* ICPs without owner */}
        <div
          className={`glass ${attendeeStats.icpNoOwner > 0 ? 'card-attention' : ''}`}
          style={{borderRadius:12}}
        >
          <div className="card-pad" style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
            <div>
              <div className="kpi-label">Unassigned ICPs</div>
              <div className="kpi-value">{attendeeStats.icpNoOwner}</div>
            </div>
            <button
              className="btn"
              onClick={() => setFilters(f => ({
                ...f,
                icp: 'yes',
                noOwner: true,
                ownerNotContacted: false,
              }))}
              style={{padding:'6px 10px', fontSize:12}}
            >
              Filter
            </button>
          </div>
        </div>

        {/* ICPs with owner, not contacted */}
        <div
          className={`glass ${attendeeStats.icpOwnerNotContacted > 0 ? 'card-attention' : ''}`}
          style={{borderRadius:12}}
        >
          <div className="card-pad" style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
            <div>
              <div className="kpi-label">Owned ICPs — not contacted</div>
              <div className="kpi-value">{attendeeStats.icpOwnerNotContacted}</div>
            </div>
            <button
              className="btn"
              onClick={() => setFilters(f => ({
                ...f,
                icp: 'yes',
                noOwner: false,
                ownerNotContacted: true,
              }))}
              style={{padding:'6px 10px', fontSize:12}}
            >
              Filter
            </button>
          </div>
        </div>
      </div>
            {/* Filters */}
      <div style={{
        display:'grid',
        gridTemplateColumns:'repeat(8, minmax(0,1fr))',
        gap:8,
        marginBottom:10,
        alignItems:'center'
      }}>
        {/* Row 1 */}
        <select className="select" value={filters.icp} onChange={e=>setFilters(f=>({...f, icp:e.target.value}))}>
          <option value="all">ICP (All)</option>
          <option value="yes">ICP ✔</option>
          <option value="no">ICP ✘</option>
        </select>

        <select className="select" value={filters.tier} onChange={e=>setFilters(f=>({...f, tier:e.target.value}))}>
          <option value="all">Tier (All)</option>
          <option value="1">T1</option>
          <option value="2">T2</option>
          <option value="3">T3</option>
        </select>

        <select className="select" value={filters.contacted} onChange={e=>setFilters(f=>({...f, contacted:e.target.value}))}>
          <option value="all">Contacted (All)</option>
          <option value="yes">✔</option>
          <option value="no">✘</option>
        </select>

        <select className="select" value={filters.meetingBooked} onChange={e=>setFilters(f=>({...f, meetingBooked:e.target.value}))}>
          <option value="all">Booked (All)</option>
          <option value="yes">✔</option>
          <option value="no">✘</option>
        </select>

        <select className="select" value={filters.meetingHeld} onChange={e=>setFilters(f=>({...f, meetingHeld:e.target.value}))}>
          <option value="all">Held (All)</option>
          <option value="yes">✔</option>
          <option value="no">✘</option>
        </select>

        <select className="select" value={filters.pipeline} onChange={e=>setFilters(f=>({...f, pipeline:e.target.value}))}>
          <option value="all">Pipeline (All)</option>
          <option value="yes">✔</option>
          <option value="no">✘</option>
        </select>

        <select className="select" value={filters.boothScan} onChange={e=>setFilters(f=>({...f, boothScan:e.target.value}))}>
          <option value="all">Scan (All)</option>
          <option value="yes">✔</option>
          <option value="no">✘</option>
        </select>

        <select className="select" value={filters.demoWatched} onChange={e=>setFilters(f=>({...f, demoWatched:e.target.value}))}>
          <option value="all">Demo (All)</option>
          <option value="yes">✔</option>
          <option value="no">✘</option>
        </select>

        {/* Row 2 */}
        <input
          className="input"
          placeholder="Search (name, title, company, country, industry)"
          value={filters.q}
          onChange={e=>setFilters(f=>({...f, q:e.target.value}))}
          style={{ gridColumn:'span 5 / span 5' }}
        />

        <div style={{ position:'relative' }}>
          <input
            list="owner-filter-list"
            className="input"
            placeholder="Owner (suggestions)"
            value={filters.owner}
            onChange={e=>setFilters(f=>({...f, owner:e.target.value}))}
          />
          <datalist id="owner-filter-list">
            {ownerOptions.map((o, i) => <option key={i} value={o} />)}
          </datalist>
        </div>

        <button className="btn" onClick={clearFilters}>Clear</button>
        <div className="muted" style={{textAlign:'right', alignSelf:'center'}}>
          Showing {filteredData.length.toLocaleString()} / {(data||[]).length.toLocaleString()}
        </div>
      </div>


      <div className="table-wrap">
        <table>
          <thead>
            <tr style={{ background: "rgba(255,255,255,0.06)" }}>
              <th style={{ padding: "10px" }}>First Name</th>
              <th style={{ padding: "10px" }}>Last Name</th>
              <th style={{ padding: "10px" }}>Job Title</th>
              <th style={{ padding: "10px" }}>Company</th>
              <th style={{ padding: "10px" }}>Country</th>
              <th style={{ padding: "10px" }}>Industry</th>
              <th style={{ padding: "10px", textAlign: "center" }}>ICP</th>
              <th style={{ padding: "10px", textAlign: "center" }}>ICP Tier</th>
              <th style={{ padding: "10px", textAlign: "center" }}>Pipeline</th>
              <th style={{ padding: "10px", textAlign: "center" }}>Contacted</th>
              <th style={{ padding: "10px", textAlign: "center" }}>Meeting Booked</th>
              <th style={{ padding: "10px", textAlign: "center" }}>Meeting Held</th>
              <th style={{ padding: "10px", textAlign: "center" }}>Booth Scan</th>
              <th style={{ padding: "10px", textAlign: "center" }}>Demo Watched</th>
              <th style={{ padding: "10px" }}>Reason</th>
              <th style={{ padding: "10px" }}>Contact Owner</th>
              <th style={{ padding: "10px", textAlign:'right', width: 120 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(!filteredData || filteredData.length === 0) ? (
              <tr>
                <td colSpan={16} style={{ padding: "16px", textAlign: "center", color: "var(--muted)" }}>
                  { (data && data.length) ? 'No matches with current filters.' : 'No attendees yet. Upload a CSV to populate this table.' }
                </td>
              </tr>
            ) : filteredData.map((p, i) => (
              <tr key={i} style={{ borderTop: "1px solid var(--line)" }}>
                {/* Inline text cells */}
                <td style={{ padding: "8px 10px" }}>
                  <InlineTextCell row={i} field="firstName" value={p.firstName} placeholder="First Name" />
                </td>
                <td style={{ padding: "8px 10px" }}>
                  <InlineTextCell row={i} field="lastName" value={p.lastName} placeholder="Last Name" />
                </td>
                <td style={{ padding: "8px 10px" }}>
                  <InlineTextCell row={i} field="title" value={p.title} placeholder="Job Title" />
                </td>
                <td style={{ padding: "8px 10px" }}>
                  <InlineTextCell row={i} field="company" value={p.company} placeholder="Company" />
                </td>
                <td style={{ padding: "8px 10px" }}>
                  <InlineTextCell row={i} field="country" value={p.country} placeholder="Country" />
                </td>
                <td style={{ padding: "8px 10px" }}>
                  <InlineTextCell row={i} field="industry" value={p.industry} placeholder="Industry" />
                </td>

                {/* Toggles */}
                <td style={{ padding: "8px 10px", textAlign: "center" }}>
                    <Toggle
                      value={!!p.icp}
                      onChange={(v) => onEdit && onEdit(i, { icp: v, icp_manual: true })}
                      title="ICP"
                    />
                </td>
                <td style={{ padding: "8px 10px", textAlign: "center" }}>
                  {p.icpTier ? `T${p.icpTier}` : '—'}
                </td>                
                <td style={{ padding: "8px 10px", textAlign: "center" }}>
                  <Toggle value={!!p.pipeline} onChange={(v) => onEdit && onEdit(i, { pipeline: v })} title="Pipeline" />
                </td>
                <td style={{ padding: "8px 10px", textAlign: "center" }}>
                  <Toggle value={!!p.contacted} onChange={(v) => onEdit && onEdit(i, { contacted: v })} title="Contacted" />
                </td>
                <td style={{ padding: "8px 10px", textAlign: "center" }}>
                  <Toggle value={!!p.meetingBooked} onChange={(v) => onEdit && onEdit(i, { meetingBooked: v })} title="Meeting Booked" />
                </td>
                <td style={{ padding: "8px 10px", textAlign: "center" }}>
                  <Toggle value={!!p.meetingHeld} onChange={(v) => onEdit && onEdit(i, { meetingHeld: v })} title="Meeting Held" />
                </td>
                <td style={{ padding: "8px 10px", textAlign: "center" }}>
                  <Toggle value={!!p.boothScan} onChange={(v) => onEdit && onEdit(i, { boothScan: v })} title="Booth Scan" />
                </td>
                <td style={{ padding: "8px 10px", textAlign: "center" }}>
                  <Toggle value={!!p.demoWatched} onChange={(v) => onEdit && onEdit(i, { demoWatched: v })} title="Demo Watched" />
                </td>
                <td style={{ padding: "8px 10px" }}>
                  {Array.isArray(p.reason) ? (
                    <ul style={{ margin:0, paddingLeft: '16px' }}>
                      {p.reason.map((r,i)=>(
                        <li key={i} style={{ fontSize:12, color:'var(--muted)' }}>{r}</li>
                      ))}
                    </ul>
                  ) : (typeof p.reason === 'string' && p.reason.trim()) ? (
                    <ul style={{ margin:0, paddingLeft: '16px' }}>
                      {p.reason.split('\n').map((r,i)=>(
                        <li key={i} style={{ fontSize:12, color:'var(--muted)' }}>{r}</li>
                      ))}
                    </ul>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
                {/* Owner with typeahead */}
                <td style={{ padding: "8px 10px" }}>
                  <InlineOwnerCell row={i} value={p.owner ?? '—'} options={ownerOptions} />
                </td>

                {/* Actions (Delete only) */}
                <td style={{ padding: "8px 10px", textAlign:'right' }}>
                  <button
                    className="btn"
                    style={{ padding:'4px 10px', fontSize:12, borderColor:'rgba(127,29,29,0.6)', background:'rgba(127,29,29,0.25)' }}
                    onClick={() => onDelete && onDelete(i)}
                    title="Delete attendee"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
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
        if (text[i+1] === '"') { field += '"'; i+=2; continue; }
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
  { event_id: "EVT001", event_name: "Risk Expo London", event_date:"2025-06-12", sponsorship_cost: 30000,
    pre_impressions: 120000, pre_referrals: 350,
    booth_scans: 180, meetings_booked_pre: 40, meetings_held: 28,
    mqls: 90, sqls: 35, influenced_pipeline: 0
  },
  { event_id: "EVT002", event_name: "Cyber Forum Berlin", event_date:"2025-02-03", sponsorship_cost: 20000,
    pre_impressions: 80000, pre_referrals: 140,
    booth_scans: 120, meetings_booked_pre: 20, meetings_held: 16,
    mqls: 0, sqls: 0, influenced_pipeline: 150000
  },
  { event_id: "EVT003", event_name: "RegTech Summit", event_date:"2025-07-18", sponsorship_cost: 25000,
    pre_impressions: 60000, pre_referrals: 90,
    booth_scans: 100, meetings_booked_pre: 15, meetings_held: 12,
    mqls: 50, sqls: 18, influenced_pipeline: 0
  },
  { 
  event_id: "EVT004",
  event_name: "AI & Law Summit",
  event_date: "2025-10-10",
  sponsorship_cost: 0,

  // Pre (optional)
  pre_impressions: 0,
  pre_referrals: 0,

  // During
  booth_scans: 0,
  meetings_booked_pre: 0,
  meetings_held: 0,
  demos_shown: 0,

  // Post
  mqls: 0,
  sqls: 0,
  influenced_pipeline: 0,

  // (optional LinkedIn metrics if you added them)
  linkedin_likes: 0,
  linkedin_comments: 0,
  linkedin_shares: 0
}
];

function computeRows(events, A) {
  return events.map(e => {
    // --- existing pre_value, etc. ---
    const pre_media_value   = ((+e.pre_impressions || 0) / 1000) * (A.cpm || 0);
    const pre_traffic_value = (+e.pre_referrals || 0) * (A.cpc || 0);
    const pre_value = pre_media_value + pre_traffic_value;

    const orgMql = +e.mqls || 0;
    const orgSql = +e.sqls || 0;
    const orgOppValue = +e.influenced_pipeline || 0;  // currency £/$/€

    const scans = +e.booth_scans || 0;
    const dMql = Math.round(scans * (A.scanToMql/100));
    const dSql = Math.round((dMql>0?dMql:orgMql) * (A.mqlToSql/100));
    const dOppCount = Math.round((dSql>0?dSql:orgSql) * (A.sqlToOpp/100)); // # of opps
    const dOppValue = dOppCount * (+A.avgDeal||0);                          // value of opps

    // Normalized counts/values (respect overrideAll)
    const mqls_norm = A.overrideAll ? dMql : (orgMql>0 ? orgMql : dMql);
    const sqls_norm = A.overrideAll ? dSql : (orgSql>0 ? orgSql : dSql);

    // NEW: Opportunities (#) normalized separately from value
    const orgOppCount = +e.opportunities_count || 0;
    const opportunities_count_norm = A.overrideAll
      ? dOppCount
      : (orgOppCount > 0 ? orgOppCount : dOppCount);

    // Existing opportunities VALUE stays as money figure
    const opportunities = A.overrideAll ? dOppValue : (orgOppValue>0 ? orgOppValue : dOppValue);

    // --- NEW: total_leads (unique) ---
    // if lists exist, union them; else fall back to naive sum (no de-dupe possible)
    const scansList   = Array.isArray(e.booth_scans_list) ? e.booth_scans_list : null;
    const meetingsList= Array.isArray(e.meetings_held_list) ? e.meetings_held_list : null;
    const demosList   = Array.isArray(e.demos_list) ? e.demos_list : null;

    const total_leads = (scansList || meetingsList || demosList)
      ? uniquePeopleCount(scansList||[], meetingsList||[], demosList||[])
      : ( (+e.booth_scans||0) + (+e.meetings_held||0) + (+e.demos_shown||0) ); // best-effort fallback

    const spend = +e.sponsorship_cost || 0;
    const roi_est = opportunities > 0 ? ((opportunities - spend) / opportunities) * 100 : 0;

    return {
      ...e,
      pre_value,
      mqls_norm,
      sqls_norm,
      opportunities,             // VALUE (currency)
      opportunities_count_norm,   // COUNT (#)
      total_leads,                // unique
      roi_est,
    };
  });
}


// Normalize attendee objects to the table schema BUT preserve extra fields (like `reason`)
function normalizeAttendee(a = {}) {
  // start by preserving everything we don't explicitly control
  const out = { ...a };

  // split legacy "name" -> first/last if needed
  let firstName = a.firstName ?? '';
  let lastName  = a.lastName  ?? '';
  if (!firstName && !lastName && a.name) {
    const parts = String(a.name).trim().split(/\s+/);
    firstName = parts.shift() || '';
    lastName  = parts.join(' ');
  }

  // prefer 'pipeline' key; fall back to 'inPipeline' if present
  const pipeline = typeof a.pipeline !== 'undefined'
    ? !!a.pipeline
    : !!a.inPipeline;

  // normalize reason to an array of up to 3 bullets
  let reason = [];
  if (Array.isArray(a.reason)) {
    reason = a.reason.filter(Boolean).slice(0, 3);
  } else if (typeof a.reason === 'string') {
    reason = a.reason.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 3);
  }

  return {
    // preserve anything else we don't touch (ids, emails, etc.)
    ...out,

    // canonical fields the UI expects
    firstName,
    lastName,
    title: a.title || '',
    company: a.company || '',
    country: a.country || '',
    industry: a.industry || '',

    // flags
    icp: !!a.icp,
    icpTier: a.icpTier ?? a.icp_tier ?? null,
    icp_manual: !!a.icp_manual,
    pipeline,
    contacted: !!a.contacted,
    meetingBooked: !!a.meetingBooked,
    meetingHeld: !!a.meetingHeld,
    boothScan: !!a.boothScan,
    demoWatched: !!a.demoWatched,
    owner: a.owner ?? '—',

    // NEW: keep the AI explanation
    reason,
  };
}

function _personKey(p){
  if (!p) return '';
  // prefer email/id, fallback to profile url, else name+company
  return (p.email || p.id || p.url || `${p.name||''}|${p.company||''}`).toLowerCase();
}

// Count unique people across up to three lists (scans, meetings, demos)
function uniquePeopleCount(a=[], b=[], c=[]) {
  const set = new Set();
  [a,b,c].forEach(list => {
    if (Array.isArray(list)) {
      list.forEach(p => {
        const k = _personKey(p);
        if (k) set.add(k);
      });
    }
  });
  return set.size;
}

// Map currency code -> symbol for label
function currencySign(code){
  const map = { GBP:'£', USD:'$', EUR:'€' };
  return map[code] || '';
}

// Percent of ICP for a metric.
// Accepts either an array of people (with .is_icp) OR a numeric count of ICP.
// `total` is the total count for the metric.
function icpPct(icp, total){
  const t = +total || 0;
  const i = Array.isArray(icp)
    ? icp.filter(x => x && x.is_icp).length
    : (+icp || 0);
  const p = t > 0 ? Math.round((i / t) * 100) : 0;
  return `${p}%`;
}
// Map common seniority labels to ranks
function seniorityRank(s){
  const m = { 'c-level':4, vp:3, director:2, manager:1, ic:0, '':0, null:0, undefined:0 };
  return m[normalizeStr(s)] ?? 0;
}
function meetsSeniority(personSeniority, minRequired){
  if (!minRequired) return true;
  return seniorityRank(personSeniority) >= seniorityRank(minRequired);
}
function evaluateICPTier(person, icp){
  const targets = (icp?.target_accounts_names || []).map(normalizeStr);
  const geos    = (icp?.geo_arr || []).map(normalizeStr);
  const minSen  = (icp?.seniority || "").trim();

  // Company match by NAME (case-insensitive)
  const companyOK = targets.length > 0 && targets.includes(normalizeStr(person.company));

  if (!companyOK) return 0; // no company match = no tier

  const personSen = inferSeniorityFromTitle(person.title);
  const seniorityOK = minSen ? meetsSeniority(personSen, minSen) : false; // if not configured, treat as false
  const geoOK = geos.length > 0 ? geos.includes(normalizeStr(person.country)) : false;

  if (companyOK && seniorityOK && geoOK) return 1;
  if (companyOK && (seniorityOK || geoOK)) return 2;
  return 3; // company only
}
function tierToICP(tier){
  // Treat Tier 1, 2, and 3 as ICP ✅
  return tier >= 1 && tier <= 3;
}
function normalizeStr(s){ return String(s || "").trim().toLowerCase(); }

function inferSeniorityFromTitle(title){
  const t = normalizeStr(title);

  // C-Level & Founders
  if (/\b(chief|ceo|cfo|coo|cto|cmo|cio|ciso|cro|cdo|cpo|cso|cxo)\b/.test(t)) return "c-level";
  if (/\b(founder|co-founder|president|owner)\b/.test(t)) return "c-level";
  // "MD" can mean Managing Director or Medical Doctor. Only count when clearly managerial.
  if (/\bmanaging director\b/.test(t)) return "c-level";
  if (/\bmd\b/.test(t) && /managing|director/.test(t)) return "c-level";

  // VP+
  if (/\b(svp|vp|vice\s*president)\b/.test(t)) return "vp";

  // Head/Director/Partner
  if (/\b(director|directeur|head\s*of|head\b|leader|global\s*(lead|head)|partner|chair)\b/.test(t)) return "director";

  // Manager+
  if (/\b(senior\s*manager|manager|supervisor|gestionnaire|lead)\b/.test(t)) return "manager";

  // Otherwise treat as individual contributor
  return "";
}

function matchesICP(person, icp){
  const targets = (icp?.target_accounts_names || []).map(normalizeStr);
  const geos    = (icp?.geo_arr || []).map(normalizeStr);
  const minSen  = (icp?.seniority || "").trim();

  // Track if at least one criterion is actually configured
  let anyCriterion = false;
  let ok = true;

  if (targets.length > 0) {
    anyCriterion = true;
    ok = ok && targets.includes(normalizeStr(person.company));
  }
  if (geos.length > 0) {
    anyCriterion = true;
    ok = ok && geos.includes(normalizeStr(person.country));
  }
  if (minSen) {
    anyCriterion = true;
    const personSen = inferSeniorityFromTitle(person.title);
    ok = ok && meetsSeniority(personSen, minSen);
  }

  // If nothing is configured, default to NOT ICP
  return anyCriterion ? ok : false;
}


function eventStatusLabel(e) {
  const s = String(e?.event_date || '').trim();
  if (!s) return 'date unknown';
  // Interpret "YYYY-MM-DD" as local midnight
  const dt = s.length === 10 ? new Date(s + 'T00:00:00') : new Date(s);
  if (isNaN(dt.getTime())) return 'date unknown';
  const today = new Date(); const d0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return dt < d0 ? 'past' : 'upcoming';
}
const Check = ({ v }) => (
  <span style={{fontWeight:600, color: v ? '#10b981' : '#ef4444'}}>
    {v ? '✔' : '✘'}
  </span>
);

// Company size "range" string like "201-1000" or "1000+"
function inRange(size, rangeStr){
  if (!size || !rangeStr) return false;
  const s = Number(size) || 0;
  if (rangeStr.includes('+')) return s >= Number(rangeStr.replace('+','')) ;
  const [a,b] = rangeStr.split('-').map(Number);
  return s >= (a||0) && s <= (b||Infinity);
}

/** Binary ICP matcher (no weights) */
function isICP(person, rules){
  const r = rules || {};

  // Exclusions
  const title = (person.title||'').toLowerCase();
  const companyDomain = (person.company_domain||'').toLowerCase();
  if ((r.title_exclude||[]).some(k => title.includes(k.toLowerCase()))) return false;
  if ((r.competitors||[]).includes(companyDomain)) return false;

  // Target accounts (if provided)
  if ((r.target_accounts||[]).length && !(r.target_accounts||[]).includes(companyDomain)) return false;

  // Industry
  if ((r.industries||[]).length && !(r.industries||[]).includes(person.industry)) return false;

  // Company size
  if ((r.company_size||[]).length){
    const ok = r.company_size.some(rs => inRange(person.company_size, rs));
    if (!ok) return false;
  }

  // Geography
  if ((r.geo||[]).length && !(r.geo||[]).includes(person.country)) return false;

  // Seniority
  if (!meetsSeniority(person.seniority, r.seniority)) return false;

  // Functions (departments)
  if ((r.functions||[]).length){
    const dept = (person.department||'').toLowerCase();
    const ok = r.functions.some(f => dept.includes(f.toLowerCase()));
    if (!ok) return false;
  }

  // Title includes
  if ((r.title_keywords||[]).length){
    const ok = r.title_keywords.some(k => title.includes(k.toLowerCase()));
    if (!ok) return false;
  }

  return true;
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
      event_date: r.event_date ?? undefined, // expect ISO "YYYY-MM-DD"
      sponsorship_cost: getNum('sponsorship_cost'),
      pre_impressions: getNum('pre_impressions'),
      pre_referrals: getNum('pre_referrals'),
      booth_scans: getNum('booth_scans'),
      meetings_booked_pre: getNum('meetings_booked_pre'),
      meetings_held: getNum('meetings_held'),
      mqls: getNum('mqls'),
      sqls: getNum('sqls'),
      influenced_pipeline: getNum('influenced_pipeline'),
      demos_shown: getNum('demos_shown'),
      opportunities_count: getNum('opportunities_count'),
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
      <div style={{fontWeight:600, marginBottom:8}}>Upload your data (csv)</div>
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
  const dataMax = Math.max(1, ...data.map(d => +d[valueKey] || 0));
  const axisMax = percent ? 100 : dataMax;            // ⬅️ cap at 100 for percentages
  const bw = cw / Math.max(1, data.length);
  const fmt = (v) => percent ? `${Math.round(v)}%` : Math.round(v).toLocaleString();


  return (
    <div ref={ref} style={{ width: '100%', height: '260px' }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Bar chart">
        <line x1={pad.l} y1={pad.t} x2={pad.l} y2={pad.t+ch} stroke="rgba(255,255,255,0.25)" />
        <line x1={pad.l} y1={pad.t+ch} x2={pad.l+cw} y2={pad.t+ch} stroke="rgba(255,255,255,0.25)" />
        {data.map((d, i) => {
          const v = +d[valueKey] || 0;
          const capped = Math.min(Math.max(0, v), axisMax);   // ⬅️ keep bars within axis
          const bh = axisMax ? (capped / axisMax) * ch : 0;   // ⬅️ scale by axisMax
          const x = pad.l + i*(cw/data.length) + (cw/data.length)*0.15;
          const y = pad.t + (ch - bh);
          const barW = (cw/data.length)*0.7;
          return (
            <g key={i}>
              <rect x={x} y={y} width={barW} height={bh} fill="#e5e7eb" />
              <text x={x + barW/2} y={pad.t+ch+14} fontSize="11" fill="#e5e7eb" textAnchor="middle">
                {(d[labelKey]||'').slice(0,18)}
              </text>
              <text x={x + barW/2} y={y-4} fontSize="11" fill="#a3a3a3" textAnchor="middle">
                {fmt(v)}
              </text>
            </g>
          );
        })}
        <text x={8} y={pad.t+8} fontSize="11" fill="#a3a3a3">{fmt(axisMax)}</text>  {/* ⬅️ show 100% */}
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
        <g>
          <rect x={pad.l+320} y={pad.t} width="10" height="10" fill={colors[0]} />
          <text x={pad.l+336} y={pad.t+10} fontSize="11" fill="#a3a3a3">{s1Name}</text>
          <rect x={pad.l+420} y={pad.t} width="10" height="10" fill={colors[1]} />
          <text x={pad.l+436} y={pad.t+10} fontSize="11" fill="#a3a3a3">{s2Name}</text>
        </g>
        <text x={8} y={pad.t+8} fontSize="11" fill="#a3a3a3">{fmt(max)}</text>
      </svg>
    </div>
  );
}
// ======= Attendee edit helpers (Phase 1) =======

// Enforce business rules for a single attendee.
// Returns a NEW object with fixes applied.
function applyAttendeeRules(next) {
  const a = { ...next };

  // Cascade: Meeting Held ⇒ Meeting Booked ⇒ Contacted
  if (a.meetingHeld) {
    a.meetingBooked = true;
    a.contacted = true;
  }
  // Cascade: Meeting Booked ⇒ Contacted
  if (a.meetingBooked) {
    a.contacted = true;
  }
  // Constraint: Demo Watched requires Booth Scan (auto-fix)
  if (a.demoWatched && !a.boothScan) {
    a.boothScan = true;
  }
  return a;
}

// Small, in-memory undo stack item
function makeUndoItem(eventId, index, prevRow) {
  return { eventId, index, prevRow };
}
const uid = () => Math.random().toString(36).slice(2, 10);

/* ============================================================
   Main Page
   ============================================================ */
export default function Page() {
  const [section, setSection] = useState('dashboard'); // dashboard | events | settings
  const [ccy, setCcy] = useState('GBP');               // Currency stays in Settings
  const [ass, setAss] = useState({ ...DEFAULT_ASSUMPTIONS });
  const [events, setEvents] = useState([...SEED_EVENTS]);
  const [eventFilter, setEventFilter] = useState('all'); // 'all' | 'upcoming' | 'past'
  const [selectedId, setSelectedId] = useState(SEED_EVENTS[0].event_id);

function handleUploadAttendees(file, eventId) {
  if (!file || !eventId) return;

  const reader = new FileReader();
  reader.onload = () => {
    const text = String(reader.result || '');
    const { data: rows } = parseCSV(text); // headers are lowercased

    const mapped = rows.map(r => {
      const firstName = r['first name'] ?? r['firstname'] ?? r['first'] ?? '';
      const lastName  = r['last name']  ?? r['lastname']  ?? r['last']  ?? '';
      const title     = r['job title']  ?? r['title']     ?? '';
      const company   = r['company']    ?? '';
      const country   = r['country']    ?? '';
      const industry  = r['industry']   ?? '';
      const email     = r['email'] ?? r['work email'] ?? r['e-mail'] ?? '';

      // Evaluate ICP immediately using current rules
      const tier  = evaluateICPTier({ title, company, country }, settings.icp);
      const isICP = tierToICP(tier);

      return {
        // identifiers
        id: r['id'] ?? r['attendee id'] ?? uid(), // prefer provided id, else generate one
        email: email || undefined,

        // core fields
        firstName,
        lastName,
        title,
        company,
        country,
        industry,

        // status flags
        icp: isICP,
        icpTier: tier,
        icp_manual: false,
        pipeline: false,
        contacted: false,
        meetingBooked: false,
        meetingHeld: false,
        boothScan: false,
        demoWatched: false,
        owner: '—',
      };
    });

    // Save into this event
    setAttendeesByEvent(prev => ({
      ...prev,
      [eventId]: mapped, // or append: [ ...(prev[eventId]||[]), ...mapped ]
    }));
  };
  reader.onerror = () => alert('Failed to read file.');
  reader.readAsText(file);
}


// === Undo stack for quick revert (last ~30 edits) ===
const [undoStack, setUndoStack] = useState([]);
function undoLast() {
  const last = undoStack[undoStack.length - 1];
  if (!last) return;
  setAttendeesByEvent(prev => {
    const list = [...(prev[last.eventId] || [])];
    list[last.index] = last.prevRow;
    return { ...prev, [last.eventId]: list };
  });
  setUndoStack(s => s.slice(0, -1));
}

// === Single-row edit entry point ===
function editAttendeeRow(index, patch) {
  const eventId = selectedId;
  setAttendeesByEvent(prev => {
    const list = prev[eventId] ? [...prev[eventId]] : [];
    const current = list[index] || {};
    const nextDraft = { ...current, ...patch };
    const next = applyAttendeeRules(nextDraft);

    // push undo
    setUndoStack(stack => [
      ...stack.slice(-29),
      makeUndoItem(eventId, index, current)
    ]);

    list[index] = next;
    return { ...prev, [eventId]: list };
  });
}
function deleteAttendeeRow(index) {
  const eventId = selectedId;
  setAttendeesByEvent(prev => {
    const list = [...(prev[eventId] || [])];
    if (index < 0 || index >= list.length) return prev;
    list.splice(index, 1);
    return { ...prev, [eventId]: list };
  });
}
const [analysing, setAnalysing] = useState(false);

async function analyseCurrentEventAttendees() {
  if (!settings.icpPrompt || !settings.icpPrompt.trim()) {
    alert("Please write and save your ICP Prompt in Settings first.");
    return;
  }
  const list = attendeesByEvent[selectedId] || [];
  if (!list.length) {
    alert("No attendees to analyse.");
    return;
  }
  setAnalysing(true);
  try {
    const payloadAttendees = list.map((a) => ({
      firstName: a.firstName || a.name?.split(/\s+/)?.[0] || "",
      lastName: a.lastName || a.name?.split(/\s+/)?.slice(1).join(" ") || "",
      title: a.title || "",
      company: a.company || "",
      industry: a.industry || "",
      country: a.country || "",
    }));

    // Single call is okay—the server batches internally.
    const res = await fetch("/api/icp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: settings.icpPrompt, attendees: payloadAttendees }),
    });

    const { results, error } = await res.json();
    if (!res.ok || error) throw new Error(error || "AI error");

    if (!Array.isArray(results) || results.length !== list.length) {
      throw new Error("Unexpected AI response shape.");
    }

    setAttendeesByEvent((prev) => {
      const before = prev[selectedId] || [];
      const after = before.map((row, i) => {
        const r = results[i] || {};
        const icp = !!r.icp;
        const reason = Array.isArray(r.reasons) ? r.reasons.slice(0, 3) : [];
        return {
          ...row,
          icp: row.icp_manual ? row.icp : icp,
          reason,
        };
      });
      return { ...prev, [selectedId]: after };
    });
  } catch (e) {
    console.error(e);
    alert("AI analysis failed. Please try again.");
  } finally {
    setAnalysing(false);
  }
}

// === Optional quick actions for hover bar (v1: contacted, booked, held, pipeline) ===
function quickAction(index, action) {
  const map = {
    contacted: { contacted: true },
    booked:    { meetingBooked: true },         // rule engine will also set contacted
    held:      { meetingHeld: true },           // will set booked + contacted
    pipeline:  { pipeline: true },
  };
  if (map[action]) editAttendeeRow(index, map[action]);
}
  const [settings, setSettings] = useState({
    icp: {
      target_accounts_names: [], // array of company names (strings, case-insensitive match)
      geo_arr: [],               // array of geo codes/names, e.g. ["UK","DE","US"]
      seniority: ""              // "", "manager", "director", "vp", "c-level"
    },
     icpPrompt: ""
  });
  const [attendeesByEvent, setAttendeesByEvent] = useState({
  // Past event (sample attendees show various states)
  EVT001: [
    // Non-ICP examples
    { name:"Liam Patel", company:"Acme Consulting",   title:"Analyst",              icp:false, pipeline:false, contacted:false, meetingBooked:false, meetingHeld:false, boothScan:true,  demoWatched:false, owner:"—" },
    { name:"Nina Rossi", company:"EduSoft",           title:"Student Intern",       icp:false, pipeline:false, contacted:true,  meetingBooked:false, meetingHeld:false, boothScan:true,  demoWatched:false, owner:"Tom Reed" },
    // ICPs but not contacted / not progressed
    { name:"Jane Doe",   company:"Clifford Chance",   title:"Director Legal Ops",   icp:true, pipeline:true, contacted:false, meetingBooked:false, meetingHeld:false, boothScan:true,  demoWatched:false, owner:"Alice Johnson" },
    { name:"Sophie Müller", company:"Freshfields",    title:"VP Legal Operations",  icp:true, pipeline:true, contacted:true,  meetingBooked:false, meetingHeld:false, boothScan:true,  demoWatched:true,  owner:"Alice Johnson" }, // demo allowed only if scan = true
    // ICPs progressed
    { name:"Mary Li",    company:"Allen & Overy",     title:"General Counsel",      icp:true,  contacted:true,  meetingBooked:true,  meetingHeld:true,  boothScan:true,  demoWatched:true,  owner:"Alice Johnson" },
    // Non-ICP progressed a bit (valid but still non-ICP)
    { name:"Carlos Alvarez", company:"PwC",           title:"Head of Procurement",  icp:false, contacted:true,  meetingBooked:true,  meetingHeld:false, boothScan:true,  demoWatched:true,  owner:"Tom Reed" },
    // Additional non-ICP
    { name:"John Smith", company:"Linklaters Vendor", title:"Recruitment Partner",  icp:false, contacted:false, meetingBooked:false, meetingHeld:false, boothScan:false, demoWatched:false, owner:"—" }
  ],

  // Another past event (can be light/empty or reuse similar patterns)
  EVT002: [
    { name:"Ava Brown", company:"CyberCo", title:"IT Manager", icp:false, contacted:false, meetingBooked:false, meetingHeld:false, boothScan:true, demoWatched:false, owner:"—" },
    { name:"Mark Chen", company:"SecureLaw", title:"CIO", icp:true, contacted:true, meetingBooked:true, meetingHeld:true, boothScan:true, demoWatched:true, owner:"Tom Reed" }
  ],

  // Past
  EVT003: [],

  // Upcoming: should have no attendees yet
  EVT004: [
        // ICP + Contacted + Meeting Booked ✔ (pre-booked)
    { name:"Amelia Grant", company:"Hogan Lovells", title:"Director Legal Ops",
      icp:true, pipeline:true, contacted:true,  meetingBooked:true,  meetingHeld:false, boothScan:false, demoWatched:false, owner:"Alice Johnson" },

    // ICP ✔, contacted ✔, meeting NOT booked
    { name:"Raj Mehta", company:"Norton Rose Fulbright", title:"Head of Legal Tech",
      icp:true,  contacted:true,  meetingBooked:false, meetingHeld:false, boothScan:false, demoWatched:false, owner:"Tom Reed" },

    // ICP ✔ only (identified target, not contacted yet)
    { name:"Elena Rossi", company:"Clifford Chance", title:"VP Legal Operations",
      icp:true,  contacted:false, meetingBooked:false, meetingHeld:false, boothScan:false, demoWatched:false, owner:"—" },

    // Contacted ✔ only (non-ICP interest)
    { name:"Peter Lang", company:"TechNova", title:"IT Manager",
      icp:false, contacted:false,  meetingBooked:false, meetingHeld:false, boothScan:false, demoWatched:false, owner:"—" },

    // Meeting Booked ✔ implies Contacted ✔ (non-ICP pre-booked)
    { name:"Sofia Martins", company:"ProcureOne", title:"Procurement Lead",
      icp:false, contacted:false,  meetingBooked:false,  meetingHeld:false, boothScan:false, demoWatched:false, owner:"—" }
  ]
});
const ownerSuggestions = useMemo(() => {
  const rows = attendeesByEvent[selectedId] || [];
  const set = new Set(rows.map(r => (r?.owner || '').trim()).filter(Boolean));
  return Array.from(set).sort();
}, [attendeesByEvent, selectedId]);

function safeLower(s){ return String(s||'').trim().toLowerCase(); }

function normalizeKeyPart(s){
  return String(s || "")
    .toLowerCase()
    .normalize('NFD')                    // strip accents
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ')         // collapse punctuation
    .trim()
    .replace(/\s+/g, ' ');               // single spaces
}

function attendeeKey(a){
  // 1) Email wins (most reliable)
  if (a.email) return normalizeKeyPart(a.email);

  // 2) Stable id next (e.g., from CSV or generated uid)
  if (a.id) return `id:${normalizeKeyPart(a.id)}`;

  // 3) Fall back to "full name + company"
  const first = a.firstName ?? (a.name ? a.name.split(/\s+/)[0] : '');
  const last  = a.lastName  ?? (a.name ? a.name.split(/\s+/).slice(1).join(' ') : '');
  const company = a.company ?? '';
  const full = `${first} ${last}`.trim();
  return `nc:${normalizeKeyPart(full)}|${normalizeKeyPart(company)}`;
}


function aggregateDuringFromAttendees(list = []) {
  const booth_scans         = list.filter(a => a.boothScan).length;
  const meetings_booked_pre = list.filter(a => a.meetingBooked).length;
  const meetings_held       = list.filter(a => a.meetingHeld).length;
  const demos_shown         = list.filter(a => a.demoWatched).length;

  const booth_scans_icp     = list.filter(a => a.icp && a.boothScan).length;
  const meetings_held_icp   = list.filter(a => a.icp && a.meetingHeld).length;
  const demos_icp           = list.filter(a => a.icp && a.demoWatched).length;

  // ✅ unique key across ANY engagement
  const uniq = new Set();
  list.forEach(a => {
    if (a.boothScan || a.meetingHeld || a.demoWatched) {
      uniq.add(attendeeKey(a));
    }
  });
  const total_leads = uniq.size;

  return {
    booth_scans,
    meetings_booked_pre,
    meetings_held,
    demos_shown,
    booth_scans_icp,
    meetings_held_icp,
    demos_icp,
    total_leads,
  };
}

// 1) LIVE "During" metrics for the selected event (deduped total leads)
const duringAgg = React.useMemo(() => {
  const list = attendeesByEvent[selectedId] || [];
  return aggregateDuringFromAttendees(list); // uses attendeeKey() for unique total_leads
}, [attendeesByEvent, selectedId]);

// 2) Keep Events.During in sync for exports / charts (optional for UI)
//    Place AFTER attendeesByEvent is declared in the file.
useEffect(() => {
  setEvents(prevEvents => {
    let anyChanged = false;
    const next = prevEvents.map(ev => {
      const list = attendeesByEvent[ev.event_id] || [];
      // write zeros too, so UI never shows "—"
      const agg = aggregateDuringFromAttendees(list);
      const keys = Object.keys(agg);
      const changed = keys.some(k => Number(ev[k] ?? 0) !== Number(agg[k] ?? 0));
      if (!changed) return ev;
      anyChanged = true;
      return { ...ev, ...agg };
    });
    return anyChanged ? next : prevEvents;
  });
}, [attendeesByEvent, setEvents]);

// 3) Re-evaluate ICP + tier when settings change
useEffect(() => {
  setAttendeesByEvent(prev => {
    let changed = false;
    const next = Object.fromEntries(
      Object.entries(prev).map(([eventId, list]) => {
        const updated = (list || []).map(a => {
          const tier = evaluateICPTier(
            { title: a.title, company: a.company, country: a.country },
            settings.icp
          );
          // Respect manual toggle for binary ICP
          const computedICP = tierToICP(tier);
          const nextICP = a.icp_manual ? a.icp : computedICP;

          if (a.icp === nextICP && (a.icpTier ?? 0) === tier) return a;
          changed = true;
          return { ...a, icp: nextICP, icpTier: tier };
        });
        return [eventId, updated];
      })
    );
    return changed ? next : prev;
  });
}, [settings.icp, setAttendeesByEvent]);

// 4) UI toggles for the accordions
const [showPre, setShowPre] = useState(true);
const [showDuring, setShowDuring] = useState(true);
const [showPost, setShowPost] = useState(true);

// 5) Derived rows and filters for Events overview
const rows = useMemo(() => computeRows(events, ass), [events, ass]);
const filteredRows = useMemo(() => {
  if (eventFilter === 'all') return rows;
  return rows.filter(r =>
    eventFilter === 'past' ? r.event_status === 'Past' : r.event_status === 'Upcoming'
  );
}, [rows, eventFilter]);

const current = rows.find(r => r.event_id === selectedId) || rows[0];

// 6) Dashboard totals
const totals = useMemo(() => {
  const spend = rows.reduce((a, r) => a + (+r.sponsorship_cost || 0), 0);
  const pre   = rows.reduce((a, r) => a + (+r.pre_value || 0), 0);
  const opps  = rows.reduce((a, r) => a + (+r.opportunities || 0), 0);
  const roi   = opps > 0 ? ((opps - spend) / opps) * 100 : 0;
  return { spend, pre, opps, roi };
}, [rows]);

// 7) Attendees stats for current event
const attendees = attendeesByEvent[current?.event_id] || [];
const totalAttendees = attendees.length;
const totalICP = attendees.filter(a => a.icp).length;
const totalICPPipeline = attendees.filter(a => a.icp && a.pipeline).length;
const attendeesICPpct = totalAttendees ? Math.round((totalICP / totalAttendees) * 100) : 0;
const icpPipelinePct  = totalICP ? Math.round((totalICPPipeline / totalICP) * 100) : 0;

// 8) Upload merge for organiser data (unchanged)
const currentRaw = events.find(e => e.event_id === (current?.event_id || '')) || events[0];
const handleUpload = (dataRows) => {
  setEvents(prev => mergeEvents(prev, dataRows));
};

// 9) Target Accounts upload (names)
const handleTargetAccountsUpload = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const { data } = parseCSV(String(reader.result || ""));
    const names = data
      .map(r => (r.company_name || r.name || "").trim())
      .filter(Boolean);
    setSettings(s => {
      const existing = new Set((s.icp.target_accounts_names || []).map(x => x.toLowerCase()));
      names.forEach(n => existing.add(n.toLowerCase()));
      return {
        ...s,
        icp: { ...s.icp, target_accounts_names: Array.from(existing) }
      };
    });
  };
  reader.readAsText(file);
};

const [manageOpen, setManageOpen] = useState(false);

// simple incremental id if you don't already have one
function genEventId() {
  const n = Math.floor(Math.random() * 1e6).toString().padStart(6, '0');
  return `EVT${n}`;
}

const NavButton = ({ label, active, onClick }) => (
  <Button
    className="block"
    onClick={onClick}
    style={{
      background: active
        ? 'rgba(255,255,255,0.14)'
        : 'rgba(255,255,255,0.06)',
    }}
  >
    {label}
  </Button>
);


// Add an empty (or nearly empty) event quickly
function addEvent({ name, date }) {
  const id = genEventId();
  const blank = {
    event_id: id,
    event_name: name || 'Untitled Event',
    event_date: date || '',
    sponsorship_cost: 0,
    // Pre
    pre_impressions: 0, pre_referrals: 0, linkedin_likes: 0, linkedin_comments: 0, linkedin_shares: 0,
    // During
    booth_scans: 0, meetings_booked_pre: 0, meetings_held: 0, demos_shown: 0,
    // Post
    mqls: 0, sqls: 0, influenced_pipeline: 0
  };
  setEvents(prev => [...prev, blank]);                // <-- your existing events state
setAttendeesByEvent(prev => ({
  ...prev,
  [id]: []              // id is the new event’s id you just generated
}));
  setSelectedId(id);                                  // jump to the new event
}

function removeEvent(id) {
  setEvents(prev => prev.filter(e => e.event_id !== id));
  setAttendeesByEvent?.((prev) => {
    const copy = { ...prev }; delete copy[id]; return copy;
  });
  // Keep selection valid
  setSelectedId(prevId => (prevId === id && events.length ? events[0].event_id : prevId));
}
useEffect(() => {
  const saved = loadPersisted();
  if (!saved) return;

  if (saved.events) setEvents(saved.events);
  if (saved.attendeesByEvent) setAttendeesByEvent(saved.attendeesByEvent);
  if (saved.ass) setAss(saved.ass);
  if (saved.settings) setSettings(saved.settings);

  if (saved.section) setSection(saved.section);
  if (saved.ccy) setCcy(saved.ccy);
  if (saved.eventFilter) setEventFilter(saved.eventFilter);

  // keep selectedId valid against saved events
  if (saved.selectedId && (saved.events || events).some(e => e.event_id === saved.selectedId)) {
    setSelectedId(saved.selectedId);
  } else if ((saved.events || events).length) {
    setSelectedId((saved.events || events)[0].event_id);
  }

  if (typeof saved.showPre === 'boolean') setShowPre(saved.showPre);
  if (typeof saved.showDuring === 'boolean') setShowDuring(saved.showDuring);
  if (typeof saved.showPost === 'boolean') setShowPost(saved.showPost);
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, []);
const persistDebouncedRef = useRef(0);
useEffect(() => {
  window.clearTimeout(persistDebouncedRef.current);
  persistDebouncedRef.current = window.setTimeout(() => {
    persistState({
      events,
      attendeesByEvent,
      ass,
      settings,
      section,
      ccy,
      eventFilter,
      selectedId,
      showPre,
      showDuring,
      showPost,
    });
  }, 150);
  return () => window.clearTimeout(persistDebouncedRef.current);
}, [
  events,
  attendeesByEvent,
  ass,
  settings,
  section,
  ccy,
  eventFilter,
  selectedId,
  showPre,
  showDuring,
  showPost
]);


  return (
    <>
      <GlobalStyles />
      <div className="app">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="brand">Sponsorship ROI Intelligence - MVP</div>
          {/* removed "Pre • During • Post" from sidebar per request */}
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

              {/* Charts */}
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

              {/* Overview table + override */}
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

                {/* Override toggle BELOW the overview table */}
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
              {/* Event controls */}
              <div className="row cols-3" style={{marginBottom:16}}>
                <Card><CardContent>
                  <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:8}}>
                    <div style={{display:'flex', gap:8, alignItems:'center'}}>
                      <div className="label">Select event</div>
                  <Select value={current.event_id} onChange={e=>setSelectedId(e.target.value)}>
                    {filteredRows.map(r => {
                      const date = r.event_date ? r.event_date : '—';
                      const status = eventStatusLabel(r);
                      return (
                        <option key={r.event_id} value={r.event_id}>
                          {`${r.event_name}, ${date} (${status})`}
                        </option>
                      );
                    })}
                  </Select>
                  </div>
                  <button
                    onClick={()=>setManageOpen(true)}
                    style={{
                      padding:'6px 12px', border:'1px solid var(--line)', borderRadius:8,
                      background:'rgba(255,255,255,0.06)', color:'var(--fg)', cursor:'pointer'
                    }}
                  >
                    Manage
                  </button>
                </div>  
                </CardContent></Card>
                <ManageEventsModal
                  open={manageOpen}
                  onClose={()=>setManageOpen(false)}
                  events={events}                         // your events array
                  onRemove={removeEvent}
                  onAdd={addEvent}
                />                                                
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

              {/* NEW: Pills to toggle Pre • During • Post visibility */}
              <div className="row" style={{marginBottom:8}}>
                <div className="pills">
                  <div className={`pill ${showPre ? 'active' : ''}`} onClick={()=>setShowPre(s=>!s)}>Pre</div>
                  <div className={`pill ${showDuring ? 'active' : ''}`} onClick={()=>setShowDuring(s=>!s)}>During</div>
                  <div className={`pill ${showPost ? 'active' : ''}`} onClick={()=>setShowPost(s=>!s)}>Post</div>
                </div>
              </div>

              {/* Accordions */}
              {/* PRE-EVENT */}
              <Card style={{marginBottom:12}}>
                <CardContent>
                  <div className="acc-h" onClick={()=>setShowPre(s=>!s)}>
                    <span>Pre-event</span>
                    <span className="muted">{showPre ? 'Hide' : 'Show'}</span>
                  </div>
                  {showPre && (
                    <div className="row cols-3">
                      <div>
                        <div className="kpi-label">Pre Impr.</div>
                        <div className="kpi-value">{(current.pre_impressions || 0).toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="kpi-label">Pre Value</div>
                        <div className="kpi-value">{money(current.pre_value, ccy)}</div>
                      </div>
                      <div>
                        <div className="kpi-label">Referrals</div>
                        <div className="kpi-value">{(current.pre_referrals || 0).toLocaleString()}</div>
                      </div>

                      {/* NEW LinkedIn metrics */}
                      <div>
                        <div className="kpi-label">LinkedIn Likes</div>
                        <div className="kpi-value">
                          {current.linkedin_likes || 0}
                          <span className="muted" style={{ marginLeft: 8 }}>
                            ICP {icpPct(current.linkedin_likes_list ?? current.linkedin_likes_icp, current.linkedin_likes)}
                          </span>
                        </div>
                        <Button style={{marginTop:6, fontSize:12, padding:'6px 8px'}}
                          onClick={()=>{
                            const rows = current.linkedin_likes_list || [];
                            const hdr = "Name,Title,Company,ProfileURL\n";
                            const csv = hdr + rows.map(r =>
                              [r.name, r.title, r.company, r.url].map(v=>`"${v||''}"`).join(',')
                            ).join('\n');
                            const blob = new Blob([csv], {type:"text/csv;charset=utf-8"});
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url; a.download = `${current.event_name}_linkedin_likes.csv`; a.click();
                            URL.revokeObjectURL(url);
                          }}>
                          View
                        </Button>
                      </div>

                      <div>
                        <div className="kpi-label">LinkedIn Comments</div>
                        <div className="kpi-value">
                          {current.linkedin_comments || 0}
                          <span className="muted" style={{ marginLeft: 8 }}>
                            ICP {icpPct(current.linkedin_comments_list ?? current.linkedin_comments_icp, current.linkedin_comments)}
                          </span>
                        </div>
                        <Button style={{marginTop:6, fontSize:12, padding:'6px 8px'}}
                          onClick={()=>{
                            const rows = current.linkedin_comments_list || [];
                            const hdr = "Name,Title,Company,ProfileURL\n";
                            const csv = hdr + rows.map(r =>
                              [r.name, r.title, r.company, r.url].map(v=>`"${v||''}"`).join(',')
                            ).join('\n');
                            const blob = new Blob([csv], {type:"text/csv;charset=utf-8"});
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url; a.download = `${current.event_name}_linkedin_comments.csv`; a.click();
                            URL.revokeObjectURL(url);
                          }}>
                          View
                        </Button>
                      </div>

                      <div>
                        <div className="kpi-label">LinkedIn Shares</div>
                        <div className="kpi-value">
                          {current.linkedin_shares || 0}
                          <span className="muted" style={{ marginLeft: 8 }}>
                            ICP {icpPct(current.linkedin_shares_list ?? current.linkedin_shares_icp, current.linkedin_shares)}
                          </span>
                        </div>
                        <Button style={{marginTop:6, fontSize:12, padding:'6px 8px'}}
                          onClick={()=>{
                            const rows = current.linkedin_shares_list || [];
                            const hdr = "Name,Title,Company,ProfileURL\n";
                            const csv = hdr + rows.map(r =>
                              [r.name, r.title, r.company, r.url].map(v=>`"${v||''}"`).join(',')
                            ).join('\n');
                            const blob = new Blob([csv], {type:"text/csv;charset=utf-8"});
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url; a.download = `${current.event_name}_linkedin_shares.csv`; a.click();
                            URL.revokeObjectURL(url);
                          }}>
                          View
                        </Button>
                    </div>
                    {/* NEW metrics directly in the same grid, columns 1 + 2 */}
                        <div>
                          <div className="kpi-label">Attendees ICP %</div>
                          <div className="kpi-value">{attendeesICPpct}%</div>
                        </div>
                        <div>
                          <div className="kpi-label">Attendee ICP % in pipeline</div>
                          <div className="kpi-value">{icpPipelinePct}%</div>
                        </div>
                        <div></div> {/* empty column 3 */}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* DURING */}
              <Card style={{marginBottom:12}}>
                <CardContent>
                  <div className="acc-h" onClick={()=>setShowDuring(s=>!s)}>
                    <span>During</span>
                    <span className="muted">{showDuring ? 'Hide' : 'Show'}</span>
                  </div>
                  {showDuring && (
                    <>
                      <div className="row cols-3">
                        <div>
                          <div className="kpi-label">Booth Scans</div>
                          <div className="kpi-value">
                            {duringAgg.booth_scans}
                            <span className="muted" style={{ marginLeft: 8 }}>
                              ICP {icpPct(current.booth_scans_list ?? duringAgg.booth_scans_icp, duringAgg.booth_scans)}
                            </span>
                          </div>
                        </div>

                        <div>
                          <div className="kpi-label">Meetings (Booked→Held)</div>
                          <div className="kpi-value">
                            {duringAgg.meetings_booked_pre} → {duringAgg.meetings_held}
                            <span className="muted" style={{ marginLeft: 8 }}>
                              ICP {icpPct(current.meetings_held_list ?? duringAgg.meetings_held_icp, duringAgg.meetings_held)}
                            </span>
                          </div>
                        </div>

                        <div>
                          <div className="kpi-label">Demos</div>
                          <div className="kpi-value">
                            {duringAgg.demos_shown}
                            <span className="muted" style={{ marginLeft: 8 }}>
                              ICP {icpPct(current.demos_list ?? duringAgg.demos_icp, duringAgg.demos_shown)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="row cols-3" style={{marginTop:8}}>
                        <div>
                          <div className="kpi-label">Total leads (unique)</div>
                          <div className="kpi-value">
                            {duringAgg.total_leads}
                            <span className="muted" style={{marginLeft:8}}></span>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>


              {/* POST-EVENT */}
              <Card>
                <CardContent>
                  <div className="acc-h" onClick={()=>setShowPost(s=>!s)}>
                    <span>Post-event</span>
                    <span className="muted">{showPost ? 'Hide' : 'Show'}</span>
                  </div>
                  {showPost && (
                    <>
                      <div className="row cols-3">
                        <div>
                          <div className="kpi-label">MQLs</div>
                          <div className="kpi-value">{current.mqls_norm || 0}</div>
                        </div>
                        <div>
                          <div className="kpi-label">SQLs</div>
                          <div className="kpi-value">{current.sqls_norm || 0}</div>
                        </div>

                        {/* NEW: Opportunities (#) */}
                        <div>
                          <div className="kpi-label">Opportunities (#)</div>
                          <div className="kpi-value">{current.opportunities_count_norm || 0}</div>
                        </div>
                      </div>

                      {/* Value row */}
                      <div className="row cols-3" style={{marginTop:8}}>
                        <div>
                          <div className="kpi-label">
                            Opportunities ({currencySign(ccy) || ccy})
                          </div>
                          <div className="kpi-value">{money(current.opportunities, ccy)}</div>
                        </div>
                      </div>

                      <div className="muted" style={{marginTop:8}}>
                        ROI (est.) = (Opportunities value − Spend) ÷ Opportunities value
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
              <AttendeesTable
                data={(attendeesByEvent[current.event_id] || []).map(normalizeAttendee)}
                ownerOptions={ownerSuggestions}
                onUploadCsv={(file) => handleUploadAttendees(file, current.event_id)}
                onEdit={(rowIndex, patch) => editAttendeeRow(rowIndex, patch)}
                onQuickAction={(rowIndex, action) => {
                  if (action === '__UNDO__') return undoLast();
                  quickAction(rowIndex, action);
                }}
                onAnalyse={analyseCurrentEventAttendees}
                onDelete={deleteAttendeeRow}
              />
            </>
          )}

          {section === 'settings' && (
            <div className="row cols-2">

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
<Card>
  <CardContent>
    <div className="subhead">ICP Rules</div>

    {/* Target Accounts — manual + CSV */}
    <div className="form-grid">
      <div className="field">
        <div className="label">Target Accounts (company names)</div>
        <TagInput
          value={(settings.icp.target_accounts_names || [])}
          onChange={(arr)=>setSettings(s=>({...s, icp:{...s.icp, target_accounts_names: arr.map(x => String(x).trim().toLowerCase()).filter(Boolean) }}))}
          placeholder="Type company name and press Enter"
        />
        <div className="help">Add company names manually, or upload a CSV.</div>

        <div className="upload-tile" style={{ marginTop: 8 }}>
          <span className="muted">CSV headers: <code>company_name</code> (or <code>name</code>)</span>
          <label className="btn" style={{padding:'6px 10px',fontSize:12,cursor:'pointer'}}>
            Upload
            <input type="file" accept=".csv" style={{display:'none'}} onChange={handleTargetAccountsUpload}/>
          </label>
        </div>

        <div className="badges" style={{ marginTop: 8 }}>
          <span className="badge">{(settings.icp.target_accounts_names||[]).length} companies</span>
          <Button
            className="btn"
            style={{padding:'6px 10px',fontSize:12}}
            onClick={()=>{
              const hdr = "company_name\n";
              const blob = new Blob([hdr], {type:"text/csv;charset=utf-8"});
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a'); a.href=url; a.download='target_accounts_template.csv'; a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Download template
          </Button>
          <div className="help" style={{ marginTop: 6 }}>
            Tiered ICP rules:
            <ul style={{ margin: '6px 0 0 16px' }}>
              <li>Tier 1: Company + Seniority + Geo</li>
              <li>Tier 2: Company + (Seniority or Geo)</li>
              <li>Tier 3: Company only</li>
            </ul>
            ICP (✔) is set for Tier 1–3.
          </div>
        </div>
      </div>
    </div>

    <div className="hr" />

    {/* Geographies */}
    <div className="form-grid">
      <div className="field">
        <div className="label">Geographies</div>
        <TagInput
          value={(settings.icp.geo_arr||[])}
          onChange={(arr)=>setSettings(s=>({...s, icp:{...s.icp, geo_arr: arr.map(x => String(x).trim()) }}))}
          placeholder="e.g. UK, DE, US"
        />
        <div className="help">Country codes or names. Leave empty for any.</div>
      </div>
    </div>

    <div className="hr" />

    {/* Minimum seniority */}
    <div className="form-grid">
      <div className="field">
        <div className="label">Minimum seniority</div>
        <Select
          value={settings.icp.seniority||""}
          onChange={e=>setSettings(s=>({...s, icp:{...s.icp, seniority:e.target.value}}))}
        >
          <option value="">Any</option>
          <option value="manager">Manager+</option>
          <option value="director">Director+</option>
          <option value="vp">VP+</option>
          <option value="c-level">C-Level</option>
        </Select>
        <div className="help">Estimated from the attendee’s title.</div>
      </div>
    </div>

    <div className="hr" />
    <div className="preview-line">
      <span className="preview-dot" />
      ICP auto-applies to attendees that match these rules.
    </div>
  </CardContent>
</Card>
<Card>
  <CardContent>
    <div className="subhead">ICP Prompt (free text)</div>
    <div className="muted" style={{ marginBottom: 8 }}>
      Tell the AI what your company does and who your ICP is (company types, roles/seniority, industries, geos).
    </div>
    <textarea
      value={settings.icpPrompt || ""}
      onChange={(e)=>setSettings(s=>({ ...s, icpPrompt: e.target.value }))}
      rows={6}
      style={{
        width:'100%', border:'1px solid var(--line)', borderRadius:10,
        background:'transparent', color:'var(--fg)', padding:10, fontFamily:'inherit'
      }}
      placeholder="Example: We sell contract analytics for large law firms and enterprise legal teams. ICP are General Counsel, Heads of Legal Ops, Directors of Legal Tech, mainly in UK/EU, >1000 employees."
    />
    <div style={{ marginTop: 8 }}>
      <Button onClick={()=>{/* nothing special needed, autosave already persists */}}>
        Save
      </Button>
    </div>
  </CardContent>
</Card>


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
                            <Card><CardContent>
                <div style={{fontWeight:600, marginBottom:8}}>Currency</div>
                <Select value={ccy} onChange={e=>setCcy(e.target.value)}>
                  <option>GBP</option><option>USD</option><option>EUR</option>
                </Select>
                <div className="muted" style={{marginTop:8}}>
                  Currency affects how Spend, Pre-event Value, and Opportunities totals are formatted.
                </div>
              </CardContent></Card>
              <Card style={{marginBottom:12}}>
              <CardContent>
                <div style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
                  <h3 style={{margin:0, fontWeight:600}}>CRM Connection</h3>
                  <button
                    style={{
                      padding:"6px 14px", borderRadius:"8px", border:"1px solid var(--line)",
                      background:"rgba(255,255,255,0.06)", color:"var(--fg)", fontSize:13, cursor:"pointer"
                    }}
                  >
                    Connect CRM
                  </button>
                </div>
                <div className="muted" style={{marginTop:8, fontSize:13}}>
                </div>
              </CardContent>
            </Card>

            </div>
          )}
        </main>
      </div>
    </>
  );
}
