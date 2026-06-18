import { useState, useEffect, useMemo } from 'react';
import { Chart as ChartJS, LinearScale, PointElement, LineElement, LineController, ScatterController, Tooltip as CTooltip, Legend as CLegend } from 'chart.js';
import { Scatter } from 'react-chartjs-2';
import { koefisienRegresi, regresiData, ringkasanModel, aktualVsFitted } from '../../data/regresiData';
import { BarChart, Bar, Cell, XAxis, YAxis, ResponsiveContainer, Tooltip, ReferenceLine } from 'recharts';

ChartJS.register(LinearScale, PointElement, LineElement, LineController, ScatterController, CTooltip, CLegend);

// Add IKE row (significant p=0.000) to coefficient table
const koefisienLengkap = [
  ...koefisienRegresi.slice(0, 2),
  { parameter: "IKE", koefisien: 0.6822, se: 0.053140, tStat: 12.8381, pValue: 0.0000 },
  ...koefisienRegresi.slice(2),
];

export default function AnalisisRegresi() {
  const [loading, setLoading] = useState(true);
  const [depVar, setDepVar] = useState('IKTE');
  const [indepVar, setIndepVar] = useState('IKE');
  const [activeView, setActiveView] = useState('scatter');

  useEffect(() => { setTimeout(() => setLoading(false), 400); }, []);

  const indepVars = ['IIEB', 'IKE', 'IKP', 'IPM', 'TLB', 'PDRB', 'NOISMK'];

  const scatterPoints = useMemo(() =>
    regresiData.map(d => ({ x: d[indepVar], y: d[depVar], label: d.provinsi })).filter(d => d.x != null && d.y != null),
  [indepVar, depVar]);

  const regression = useMemo(() => {
    if (scatterPoints.length < 3) return { slope: 0, intercept: 0, r2: 0 };
    const n = scatterPoints.length;
    const sX = scatterPoints.reduce((s, p) => s + p.x, 0);
    const sY = scatterPoints.reduce((s, p) => s + p.y, 0);
    const sXY = scatterPoints.reduce((s, p) => s + p.x * p.y, 0);
    const sX2 = scatterPoints.reduce((s, p) => s + p.x * p.x, 0);
    const slope = (n * sXY - sX * sY) / (n * sX2 - sX * sX);
    const intercept = (sY - slope * sX) / n;
    const yM = sY / n;
    const ssTot = scatterPoints.reduce((s, p) => s + (p.y - yM) ** 2, 0);
    const ssRes = scatterPoints.reduce((s, p) => s + (p.y - (slope * p.x + intercept)) ** 2, 0);
    return { slope, intercept, r2: ssTot ? 1 - ssRes / ssTot : 0 };
  }, [scatterPoints]);

  const xMin = Math.min(...scatterPoints.map(p => p.x));
  const xMax = Math.max(...scatterPoints.map(p => p.x));

  const residualData = aktualVsFitted.slice(0, 20).map(d => ({
    provinsi: d.provinsi.length > 10 ? d.provinsi.slice(0, 10) + '.' : d.provinsi,
    residual: parseFloat(d.residual.toFixed(2)),
    fill: d.residual >= 0 ? '#1a659e' : '#FF5A29'
  }));

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Memuat data...</div>;

  const chartData = {
    datasets: [
      { label: 'Provinsi', data: scatterPoints, backgroundColor: '#1a659e', pointRadius: 5, pointHoverRadius: 8, pointBorderColor: '#fff', pointBorderWidth: 2 },
      { label: 'Regresi Spline', data: [{ x: xMin, y: regression.slope * xMin + regression.intercept }, { x: xMax, y: regression.slope * xMax + regression.intercept }], type: 'line', borderColor: '#FFC400', borderWidth: 2.5, borderDash: [5, 4], pointRadius: 0, fill: false }
    ]
  };

  const chartOpts = {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      tooltip: {
        callbacks: { label: (ctx) => { const pt = scatterPoints[ctx.dataIndex]; return pt ? `${pt.label}: ${pt.x.toFixed(2)} → ${pt.y.toFixed(2)}` : ''; } },
        backgroundColor: '#ffffff', titleColor: '#1e293b', bodyColor: '#475569', borderColor: '#e0e8f0', borderWidth: 1, padding: 10
      },
      legend: { labels: { color: '#64748b', font: { size: 11, family: 'Plus Jakarta Sans' } } }
    },
    scales: {
      x: { title: { display: true, text: indepVar, color: '#94a3b8' }, ticks: { color: '#94a3b8' }, grid: { color: 'rgba(0,0,0,0.04)' } },
      y: { title: { display: true, text: depVar, color: '#94a3b8' }, ticks: { color: '#94a3b8' }, grid: { color: 'rgba(0,0,0,0.04)' } }
    }
  };

  return (
    <div>
      {/* Summary Stats */}
      <div className="stats-grid">
        {[
          { l: "R²", v: ringkasanModel.R2.toFixed(4), sub: "Goodness of Fit", color: 'var(--blue)' },
          { l: "R² Adj.", v: ringkasanModel.R2Adj.toFixed(4), sub: "Adjusted", color: 'var(--blue)' },
          { l: "MAPE", v: ringkasanModel.MAPE.toFixed(2) + "%", sub: "Error Forecast", color: 'var(--success)' },
          { l: "GCV", v: ringkasanModel.GCV.toFixed(2), sub: "Knot Selector", color: 'var(--yellow)' },
        ].map((m, i) => (
          <div key={i} className="stat-card animate-in">
            <div className="stat-label">{m.l}</div>
            <div className="stat-value" style={{ color: m.color, fontSize: 26 }}>{m.v}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{m.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid-1-2">
        {/* Left: variable selector */}
        <div className="card animate-in">
          <div className="card-header">
            <div>
              <div className="card-title">Variabel Model</div>
            </div>
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Variabel Y (Dependen)</label>
            <select value={depVar} onChange={e => setDepVar(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', background: '#f4f8fc', fontSize: 13 }}>
              <option value="IKTE">IKTE — Kesiapan Transisi</option>
              <option value="IKE">IKE — Ketahanan Ekonomi</option>
              <option value="IIEB">IIEB — Inovasi Energi</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Variabel X (Independen)</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {indepVars.filter(v => v !== depVar).map(v => (
                <button key={v} onClick={() => setIndepVar(v)}
                  style={{ padding: '8px 12px', textAlign: 'left', background: indepVar === v ? 'var(--info-bg)' : 'transparent', color: indepVar === v ? 'var(--blue)' : 'var(--text-secondary)', border: '1px solid', borderColor: indepVar === v ? 'var(--blue)' : 'var(--border-color)', borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: indepVar === v ? 700 : 400, cursor: 'pointer' }}>
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: chart + tabs */}
        <div className="card animate-in">
          <div className="card-header">
            <div>
              <div className="card-title">Visualisasi Regresi</div>
              <div className="card-subtitle">{depVar} terhadap {indepVar}</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {['scatter', 'residual'].map(v => (
                <button key={v} className={`tab ${activeView === v ? 'active' : ''}`} onClick={() => setActiveView(v)} style={{ marginBottom: 0 }}>
                  {v === 'scatter' ? 'Scatter' : 'Residual'}
                </button>
              ))}
            </div>
          </div>
          <div style={{ height: 320 }}>
            {activeView === 'scatter' ? (
              <Scatter data={chartData} options={chartOpts} />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={residualData} margin={{ top: 5, right: 10, left: -25, bottom: 40 }}>
                  <XAxis dataKey="provinsi" tick={{ fill: '#94a3b8', fontSize: 9 }} angle={-45} textAnchor="end" axisLine={false} tickLine={false} interval={0} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={v => v.toFixed(4)} contentStyle={{ borderRadius: 8, fontSize: 12, border: '1px solid #e0e8f0' }} />
                  <ReferenceLine y={0} stroke="#FF5A29" strokeDasharray="4 4" />
                  <Bar dataKey="residual" name="Residual" radius={[3, 3, 0, 0]} barSize={14}>
                    {residualData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="insight-strip" style={{ marginTop: 14 }}>
            <span style={{ fontSize: 12, color: 'var(--blue)', fontWeight: 600 }}>
              R² scatter = {regression.r2.toFixed(4)} · Model Global R² = {ringkasanModel.R2.toFixed(4)} · MAPE = {ringkasanModel.MAPE.toFixed(2)}%
            </span>
          </div>
        </div>
      </div>

      {/* Coefficient Table */}
      <div className="card animate-in table-wrapper">
        <div className="card-header">
          <div>
            <div className="card-title">Estimasi Parameter — Semiparametrik Spline Truncated</div>
            <div className="card-subtitle">Signifikansi koefisien dan titik knot model regresi</div>
          </div>
          <span className="badge info">n={ringkasanModel.n} · F={ringkasanModel.Fstat} · p&lt;0.001</span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Parameter</th>
              <th>Koefisien</th>
              <th>Std. Error</th>
              <th>t-statistik</th>
              <th>p-value</th>
              <th>Signifikansi</th>
            </tr>
          </thead>
          <tbody>
            {koefisienLengkap.map((r, i) => {
              const isSig = r.pValue < 0.05;
              const isIKE = r.parameter === "IKE";
              return (
                <tr key={i} style={{ background: isIKE ? 'rgba(26,101,158,0.05)' : isSig ? 'rgba(22,163,74,0.03)' : 'transparent', fontWeight: isIKE ? 700 : 400 }}>
                  <td style={{ fontWeight: 700, color: isIKE ? 'var(--blue)' : 'var(--text-primary)' }}>{r.parameter} {isIKE && <span style={{ fontSize: 10, background: 'var(--info-bg)', color: 'var(--blue)', padding: '2px 6px', borderRadius: 10, marginLeft: 4 }}>kunci</span>}</td>
                  <td style={{ color: r.koefisien >= 0 ? 'var(--success)' : 'var(--danger)', fontFamily: 'monospace' }}>{r.koefisien.toFixed(6)}</td>
                  <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{r.se.toFixed(6)}</td>
                  <td style={{ fontFamily: 'monospace', color: 'var(--text-secondary)' }}>{r.tStat.toFixed(4)}</td>
                  <td style={{ color: isSig ? 'var(--success)' : 'var(--text-muted)', fontFamily: 'monospace', fontWeight: isSig ? 700 : 400 }}>
                    {r.pValue === 0 ? '0.0000' : r.pValue.toFixed(4)}
                  </td>
                  <td style={{ color: 'var(--yellow)', fontWeight: 700, fontSize: 15 }}>
                    {r.pValue < 0.001 ? '★★★' : r.pValue < 0.01 ? '★★' : r.pValue < 0.05 ? '★' : ''}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div style={{ display: 'flex', gap: 14, marginTop: 12, fontSize: 11, color: 'var(--text-muted)', justifyContent: 'flex-end' }}>
          <span>★★★ p&lt;0.001</span><span>★★ p&lt;0.01</span><span>★ p&lt;0.05</span>
        </div>
      </div>
    </div>
  );
}
