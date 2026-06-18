import { useState, useEffect } from 'react';
import { lingamEdges, directEffects, pathEffects, implikasi, nodePositions } from '../../data/lingamData';
import { variabelDescriptions } from '../../data/regresiData';

/**
 * Causal Structure (from LiNGAM output):
 * Exogenous → Mediators → IKTE
 *
 * DIRECT to IKTE  (solid lines):   IKE → IKTE (0.68), TLB → IKTE (0.22)
 * INDIRECT paths (dashed lines):
 *   IIEB → IKE,  IKP → NOISMK,  IPM → TLB
 *   PDRB → IKE,  PDRB → TLB
 *   NOISMK → IKE, NOISMK → TLB
 */
function PathDiagram() {
  return (
    <svg viewBox="0 0 820 480" style={{ width: '100%', maxHeight: 440, display: 'block' }}>
      {/* Layer labels */}
      <text x="80" y="22" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontWeight="700" letterSpacing="1.5">EKSOGEN</text>
      <text x="410" y="22" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontWeight="700" letterSpacing="1.5">MEDIATOR</text>
      <text x="720" y="22" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontWeight="700" letterSpacing="1.5">OUTCOME</text>

      {/* Background columns */}
      <rect x="6" y="32" width="148" height="430" rx="14" fill="rgba(26,101,158,0.03)" />
      <rect x="280" y="32" width="255" height="430" rx="14" fill="rgba(26,101,158,0.04)" />
      <rect x="630" y="32" width="180" height="430" rx="14" fill="rgba(22,163,74,0.04)" />

      <defs>
        <marker id="arrowBlue" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#1a659e" />
        </marker>
        <marker id="arrowGold" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#b45309" />
        </marker>
      </defs>

      {/* ---- DASHED lines (indirect paths — mediator to mediator or exogenous to mediator) ---- */}
      {lingamEdges.filter(e => e.target !== 'IKTE').map((edge, i) => {
        const src = nodePositions[edge.source];
        const tgt = nodePositions[edge.target];
        if (!src || !tgt) return null;
        const cx = (src.x + tgt.x) / 2;
        const cy = Math.min(src.y, tgt.y) - 20;
        const isPos = edge.coefficient >= 0;
        const thickness = Math.max(1.5, Math.min(Math.abs(edge.coefficient) * 7, 4));
        return (
          <g key={`i-${i}`}>
            <path
              d={`M ${src.x + 42} ${src.y} Q ${cx} ${cy} ${tgt.x - 42} ${tgt.y}`}
              fill="none" stroke={isPos ? '#1a659e' : '#FF5A29'}
              strokeWidth={thickness} strokeDasharray="6 4"
              markerEnd={isPos ? 'url(#arrowBlue)' : 'url(#arrowGold)'}
              opacity={0.55}
            />
            <rect x={cx - 16} y={cy - 9} width={32} height={16} fill="#fff" rx="4" opacity={0.85} />
            <text x={cx} y={cy} textAnchor="middle" fill={isPos ? '#1a659e' : '#FF5A29'} fontSize="10" fontWeight="700" dominantBaseline="middle">
              {edge.coefficient.toFixed(2)}
            </text>
          </g>
        );
      })}

      {/* ---- SOLID lines (direct to IKTE) ---- */}
      {lingamEdges.filter(e => e.target === 'IKTE').map((edge, i) => {
        const src = nodePositions[edge.source];
        const tgt = nodePositions[edge.target];
        if (!src || !tgt) return null;
        return (
          <g key={`d-${i}`}>
            <line
              x1={src.x + 42} y1={src.y}
              x2={tgt.x - 42} y2={tgt.y}
              stroke="#1a659e" strokeWidth={Math.max(3, edge.coefficient * 6)}
              markerEnd="url(#arrowBlue)" opacity={0.9}
            />
            <rect x={(src.x + tgt.x) / 2 - 18} y={(src.y + tgt.y) / 2 - 10} width={36} height={18} fill="#fff" rx="5" opacity={0.92} />
            <text x={(src.x + tgt.x) / 2} y={(src.y + tgt.y) / 2} textAnchor="middle" fill="#1a659e" fontSize="11" fontWeight="800" dominantBaseline="middle">
              {edge.coefficient.toFixed(2)}
            </text>
          </g>
        );
      })}

      {/* ---- Nodes ---- */}
      {Object.entries(nodePositions).map(([name, pos]) => {
        const isOutcome = pos.layer === 'outcome';
        const isMed = pos.layer === 'mediating';
        const bg = isOutcome ? '#16a34a' : isMed ? '#1a659e' : '#ffffff';
        const textColor = (isOutcome || isMed) ? '#ffffff' : '#1e293b';
        const stroke = isOutcome ? '#16a34a' : isMed ? '#1a659e' : '#c8d8e8';
        return (
          <g key={name}>
            <rect x={pos.x - 42} y={pos.y - 22} width={84} height={44} rx="10"
              fill={bg} stroke={stroke} strokeWidth={isOutcome || isMed ? 0 : 2}
              style={{ filter: 'drop-shadow(0 3px 8px rgba(0,0,0,0.08))' }}
            />
            <text x={pos.x} y={pos.y + 1} textAnchor="middle" fill={textColor} fontSize="14" fontWeight="800">{name}</text>
            <text x={pos.x} y={pos.y + 16} textAnchor="middle" fill={isOutcome || isMed ? 'rgba(255,255,255,0.75)' : 'var(--text-muted)'} fontSize="8.5" fontWeight="600">
              {variabelDescriptions[name]?.split(' ').slice(0, 2).join(' ')}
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
            <div className="card-title">Diagram Jalur Kausal — LiNGAM (Linear Non-Gaussian Acyclic Model)</div>
            <div className="card-subtitle">Garis penuh = jalur langsung (direct), garis putus-putus = jalur tidak langsung (indirect)</div>
          </div>
          <div style={{ display: 'flex', gap: 14, fontSize: 11, color: 'var(--text-muted)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <svg width="22" height="6"><line x1="0" y1="3" x2="22" y2="3" stroke="#1a659e" strokeWidth="2.5" /></svg>
              Langsung (Direct)
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <svg width="22" height="6"><line x1="0" y1="3" x2="22" y2="3" stroke="#1a659e" strokeWidth="2" strokeDasharray="5 3" /></svg>
              Tidak Langsung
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
