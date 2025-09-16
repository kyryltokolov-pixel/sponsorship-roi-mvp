import { useState, useCallback } from "react";

export default function Upload({ onFile }) {
  const [drag, setDrag] = useState(false);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDrag(false);
    const f = e.dataTransfer?.files?.[0];
    if (f) onFile?.(f);
  }, [onFile]);

  return (
    <div
      className={`drop ${drag ? "drag" : ""}`}
      onDragOver={(e)=>{ e.preventDefault(); setDrag(true); }}
      onDragLeave={()=> setDrag(false)}
      onDrop={onDrop}
    >
      <div style={{ marginBottom: 8, fontWeight: 600 }}>Upload organiser CSV</div>
      <div className="subtle" style={{ marginBottom: 10 }}>
        Drag & drop or click to select a file. Expected headers:
        <br />
        <code style={{ fontSize: 12 }}>
          event_id, event_name, sponsorship_cost, pre_impressions, pre_referrals, booth_scans, meetings_booked_pre, meetings_held, mqls, sqls, influenced_pipeline
        </code>
      </div>
      <label className="btn ghost" style={{ cursor: "pointer" }}>
        Choose file
        <input
          type="file"
          accept=".csv,text/csv"
          style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile?.(f);
          }}
        />
      </label>
    </div>
  );
}
