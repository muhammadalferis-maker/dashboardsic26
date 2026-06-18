import { useState, useEffect } from 'react';
import { lingamEdges, directEffects, pathEffects, implikasi, nodePositions } from '../../data/lingamData';
import { variabelDescriptions } from '../../data/regresiData';

/**
 * Causal Structure (from LiNGAM output):
 * Exogenous → Mediators → IKTE
 * IKTE → Outcomes
 */
function PathDiagram() {
  return (
    <svg viewBox="0 0 820 480" style={{ width: '100%', maxHeight: 440, display: 'block' }}>
      {/* Layer labels */}
      <text x="80" y="22" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontWeight="700" letterSpacing="1.5">EKSOGEN</text>
      <text x="400" y="22" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontWeight="700" letterSpacing="1.5">MEDIATOR & TARGET</text>
      <text x="720" y="22" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontWeight="700" letterSpacing="1.5">OUTCOME</text>

      {/* Background columns */}
      <rect x="6" y="32" width="148" height="430" rx="14" fill="rgba(26,101,158,0.03)" />
      <rect x="235" y="32" width="335" height="430" rx="14" fill="rgba(26,101,158,0.04)" />
      <rect x="630" y="32" width="180" height="430" rx="14" fill="rgba(22,163,74,0.04)" />

      <defs>
        <marker id="arrowBlue" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#1a659e" />
        </marker>
        <marker id="arrowGold" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#b45309" />
        </marker>
      </defs>

      {/* ---- ALL lines (drawn as solid arcs or lines based on layout) ---- */}
      {lingamEdges.map((edge, i) => {
        const src = nodePositions[edge.source];
        const tgt = nodePositions[edge.target];
        if (!src || !tgt) return null;
        
        const isPos = edge.coefficient >= 0;
        const color = isPos ? '#1a659e' : '#FF5A29';
        const marker = isPos ? 'url(#arrowBlue)' : 'url(#arrowGold)';
        const thickness = Math.max(2, Math.min(Math.abs(edge.coefficient) * 4, 6));
        
        let pathD = '';
        let cx, cy;

        // If nodes are on the same x axis or directly connected horizontally
        if (Math.abs(src.y - tgt.y) < 20 || Math.abs(src.x - tgt.x) > 300) {
          pathD = `M ${src.x + 42} ${src.y} L ${tgt.x - 42} ${tgt.y}`;
          cx = (src.x + tgt.x) / 2;
          cy = (src.y + tgt.y) / 2;
        } else {
          // Add a slight curve for paths to avoid overlap
          cx = (src.x + tgt.x) / 2;
          cy = (src.y + tgt.y) / 2 - 20;
          pathD = `M ${src.x + 42} ${src.y} Q ${cx} ${cy} ${tgt.x - 42} ${tgt.y}`;
        }

        return (
          <g key={`edge-${i}`}>
            <path
              d={pathD}
              fill="none" stroke={color}
              strokeWidth={thickness}
              markerEnd={marker}
              opacity={0.8}
            />
            <rect x={cx - 18} y={cy - 10} width={36} height={20} fill="#fff" rx="4" opacity={0.9} />
            <text x={cx} y={cy + 1} textAnchor="middle" fill={color} fontSize="11" fontWeight="800" dominantBaseline="middle">
              {edge.coefficient.toFixed(2)}
            </text>
          </g>
        );
      })}

      {/* ---- Nodes ---- */}
      {Object.entries(nodePositions).map(([name, pos]) => {
        const isOutcome = pos.layer === 'outcome';
        const isMed = pos.layer === 'mediating';
        const isMed2 = pos.layer === 'mediating2'; // IKTE
        
        let bg = '#ffffff';
        let stroke = '#c8d8e8';
        let textColor = '#1e293b';
        let strokeW = 2;
        
        if (isMed2) { bg = '#1a659e'; textColor = '#ffffff'; strokeW = 0; }
        else if (isMed) { bg = '#f8fafc'; stroke = '#1a659e'; textColor = '#1a659e'; strokeW = 2; }
        else if (isOutcome) { bg = '#16a34a'; textColor = '#ffffff'; strokeW = 0; }
        
        const desc = variabelDescriptions[name]?.split(' ').slice(0, 2).join(' ') || name;

        return (
          <g key={name}>
            <rect x={pos.x - 44} y={pos.y - 24} width={88} height={48} rx="12"
              fill={bg} stroke={stroke} strokeWidth={strokeW}
              style={{ filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.06))' }}
            />
            <text x={pos.x} y={pos.y + 2} textAnchor="middle" fill={textColor} fontSize="15" fontWeight="800">{name}</text>
            <text x={pos.x} y={pos.y + 16} textAnchor="middle" fill={isMed2 || isOutcome ? 'rgba(255,255,255,0.85)' : 'var(--text-muted)'} fontSize="9" fontWeight="600">
              {desc}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function AnalisisJalur() {
  const [loading, setLoading] = useState(true);
  useEffect(() => { setTimeout(() => setLoading(false), 400); }, []);

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Memuat data...</div>;

  const maxTotal = Math.max(...pathEffects.map(p => Math.abs(p.totalEffect)));

  return (
    <div>
      {/* Diagram */}
      <div className="card animate-in" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <div>
            <div className="card-title">Diagram Jalur Kausal — Dampak IKTE</div>
            <div className="card-subtitle">Pengaruh Eksogen (NOISMK, PDRB) melalui Mediator terhadap IKTE dan Dampak Lanjutannya</div>
          </div>
          <div style={{ display: 'flex', gap: 14, fontSize: 11, color: 'var(--text-muted)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <svg width="22" height="6"><line x1="0" y1="3" x2="22" y2="3" stroke="#1a659e" strokeWidth="2.5" /></svg>
              Jalur Pengaruh Positif
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <svg width="22" height="6"><line x1="0" y1="3" x2="22" y2="3" stroke="#FF5A29" strokeWidth="2.5" /></svg>
              Jalur Pengaruh Negatif
            </span>
          </div>
        </div>
        <PathDiagram />
      </div>

      <div className="grid-2-1">
        {/* Effect Decomposition Table */}
        <div className="card animate-in table-wrapper">
          <div className="card-header">
            <div>
              <div className="card-title">Dekomposisi Efek terhadap IKTE</div>
              <div className="card-subtitle">Besaran pengaruh langsung dan tidak langsung</div>
            </div>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Variabel</th>
                <th>Direct</th>
                <th>Indirect</th>
                <th>Total</th>
                <th style={{ width: 90 }}>Proporsi</th>
              </tr>
            </thead>
            <tbody>
              {pathEffects.map((r, i) => {
                const bw = maxTotal > 0 ? (Math.abs(r.totalEffect) / maxTotal) * 100 : 0;
                const isDirect = r.directEffect > 0;
                return (
                  <tr key={i} style={{ background: isDirect ? 'rgba(26,101,158,0.04)' : 'transparent' }}>
                    <td style={{ fontWeight: 700, color: isDirect ? 'var(--blue)' : 'var(--text-primary)' }}>
                      {r.variabel}
                      {isDirect && <span style={{ fontSize: 10, background: 'var(--info-bg)', color: 'var(--blue)', padding: '1px 6px', borderRadius: 8, marginLeft: 6 }}>direct</span>}
                    </td>
                    <td style={{ color: r.directEffect > 0 ? 'var(--success)' : 'var(--text-muted)', fontFamily: 'monospace', fontWeight: r.directEffect > 0 ? 700 : 400 }}>
                      {r.directEffect.toFixed(4)}
                    </td>
                    <td style={{ color: r.indirectEffect > 0 ? '#b45309' : 'var(--text-muted)', fontFamily: 'monospace' }}>
                      {r.indirectEffect.toFixed(4)}
                    </td>
                    <td style={{ fontWeight: 800, fontFamily: 'monospace', color: r.totalEffect > 0 ? 'var(--blue)' : 'var(--text-muted)' }}>
                      {r.totalEffect.toFixed(4)}
                    </td>
                    <td>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${bw}%`, background: isDirect ? 'var(--blue)' : '#FFC400' }} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Direct — jangka pendek */}
          <div className="card animate-in">
            <div className="card-header" style={{ marginBottom: 12 }}>
              <div>
                <div className="card-title">⚡ Direct — Intervensi Jangka Pendek</div>
                <div className="card-subtitle">Variabel dengan efek langsung ke IKTE</div>
              </div>
            </div>
            {directEffects.map((d, i) => (
              <div key={i} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 26, height: 26, background: 'var(--accent-gradient)', borderRadius: 6, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 11, fontWeight: 800 }}>{d.variabel}</span>
                    {variabelDescriptions[d.variabel]}
                  </span>
                  <span style={{ fontSize: 16, fontWeight: 900, color: 'var(--blue)' }}>{d.efek.toFixed(4)}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill purple" style={{ width: `${d.efek * 100}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Indirect — jangka panjang */}
          <div className="card animate-in">
            <div className="card-header" style={{ marginBottom: 12 }}>
              <div>
                <div className="card-title">🔁 Indirect — Intervensi Jangka Panjang</div>
                <div className="card-subtitle">Efek hulu melalui mediator IKE/TLB</div>
              </div>
            </div>
            {pathEffects.filter(p => p.indirectEffect > 0).map((d, i) => (
              <div key={i} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>{d.variabel} → IKE/TLB → IKTE</span>
                  <span style={{ fontSize: 13, fontWeight: 800, color: '#b45309' }}>{d.indirectEffect.toFixed(4)}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill orange" style={{ width: `${(d.indirectEffect / 0.45) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Ringkasan kebijakan — singkat dan to the point */}
          <div className="card animate-in insight-strip">
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--blue)', textTransform: 'uppercase', marginBottom: 8 }}>📝 Implikasi Kebijakan</div>
            <div style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.7, fontWeight: 500 }}>
              <p style={{ marginBottom: 8 }}>
                <strong style={{ color: 'var(--blue)' }}>Jangka pendek:</strong> Prioritaskan <strong>IKE</strong> (β=0.68) dan <strong>TLB</strong> (β=0.22) — keduanya adalah satu-satunya jalur direct ke IKTE.
              </p>
              <p>
                <strong style={{ color: '#b45309' }}>Jangka panjang:</strong> Intervensi hulu pada <strong>NOISMK</strong> (0.44) dan <strong>PDRB</strong> (0.33) yang bekerja melalui IKE/TLB untuk mendorong IKTE secara struktural.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
