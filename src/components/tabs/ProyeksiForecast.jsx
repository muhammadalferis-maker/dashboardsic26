import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Area, ComposedChart, Legend } from 'recharts';
import { timeSeriesData, ndcTargets, mapeValues } from '../../data/timeseriesData';
import { formatShort } from '../../utils/helpers';

const subTabs = [
  { key: 'emisi', label: '🌡️ Emisi GRK', aktual: 'aktualEmisi', prediksi: 'prediksiEmisi', unit: 'tCO₂eq', target: ndcTargets.emisi },
  { key: 'pertumbuhan', label: '📈 Nilai Tambah', aktual: 'aktualPertumbuhan', prediksi: 'prediksiPertumbuhan', unit: 'Jt Rp', target: ndcTargets.pertumbuhan },
  { key: 'konsumsi', label: '⚡ Konsumsi Energi', aktual: 'aktualKonsumsi', prediksi: 'prediksiKonsumsi', unit: 'GJ', target: ndcTargets.konsumsi },
];

const insights = {
  emisi: {
    headline: "Skenario BAU melampaui target NDC 29% di 2030",
    text: "Jika tidak ada intervensi struktural, emisi industri diproyeksikan tumbuh 2,8% per tahun. Skenario optimistis membutuhkan adopsi teknologi rendah karbon dan substitusi bahan bakar fosil.",
    color: 'danger',
    metrics: [
      { label: 'Baseline 2023', value: '216 MtCO₂' },
      { label: 'Target NDC 2030', value: '189 MtCO₂' },
      { label: 'Selisih Skenario Opt.', value: '-27 Mt' },
    ]
  },
  pertumbuhan: {
    headline: "Nilai tambah manufaktur tumbuh stabil pasca-COVID",
    text: "Model Grey menangkap recovery kuat pasca-2021. Skenario optimistis mensyaratkan pertumbuhan produktivitas 6-7% p.a. melalui modernisasi teknologi hijau.",
    color: 'success',
    metrics: [
      { label: 'CAGR 2018-2023', value: '+4,1%' },
      { label: 'Proyeksi 2030', value: 'Rp 2.600 T' },
      { label: 'Target Premium', value: '+6,5% p.a.' },
    ]
  },
  konsumsi: {
    headline: "Intensitas energi industri masih tinggi",
    text: "Konsumsi energi fosil terus meningkat seiring kapasitas produksi. Efisiensi energi dan transisi ke EBT diperlukan untuk memotong konsumsi 17% pada 2030.",
    color: 'warning',
    metrics: [
      { label: 'Intensitas Energi', value: '0,44 GJ/jt Rp' },
      { label: 'Target Efisiensi', value: '-17% di 2030' },
      { label: 'Potensi Hemat', value: '152 PJ' },
    ]
  }
};

export default function ProyeksiForecast() {
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState('emisi');
  const [scenarios, setScenarios] = useState({ BAU: true, optimistis: true, pesimistis: false });

  useEffect(() => { setTimeout(() => setLoading(false), 400); }, []);

  const tab = subTabs.find(t => t.key === activeSubTab);
  const insight = insights[activeSubTab];

  const chartData = timeSeriesData.map(d => {
    const base = { tahun: d.tahun, aktual: d[tab.aktual], prediksi: d[tab.prediksi] };
    const fv = d[tab.aktual] === null ? d[tab.prediksi] : null;
    if (fv !== null) {
      base.forecastBAU = fv;
      base.forecastOpt = Math.round(fv * 0.72);
      base.forecastPes = Math.round(fv * 1.15);
      base.ciUpper = Math.round(fv * 1.08);
      base.ciLower = Math.round(fv * 0.92);
    }
    return base;
  });

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 10, padding: '10px 14px', fontSize: 12, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <p style={{ fontWeight: 700, marginBottom: 6, color: '#1e293b' }}>Tahun {label}</p>
        {payload.filter(p => p.value != null).map((p, i) => (
          <p key={i} style={{ color: p.color, display: 'flex', gap: 10, justifyContent: 'space-between' }}>
            <span>{p.name}</span>
            <span style={{ fontWeight: 700 }}>{formatShort(p.value)}</span>
          </p>
        ))}
      </div>
    );
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Memuat data...</div>;

  return (
    <div>
      {/* Sub-tab selector */}
      <div className="tabs" style={{ marginBottom: 16 }}>
        {subTabs.map(st => (
          <button key={st.key} onClick={() => setActiveSubTab(st.key)} className={`tab ${activeSubTab === st.key ? 'active' : ''}`}>
            {st.label}
          </button>
        ))}
      </div>

      <div className="grid-3-2">
        {/* Main Chart */}
        <div className="card animate-in">
          <div className="card-header">
            <div>
              <div className="card-title">Proyeksi Piecewise Non-Linear Grey Model</div>
              <div className="card-subtitle">Estimasi 2000–2030 · Model PNLGM</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {[['BAU', '#64748b'], ['optimistis', 'var(--success)'], ['pesimistis', 'var(--red)']].map(([key, color]) => (
                <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer', fontSize: 11, fontWeight: 600, color: scenarios[key] ? color : 'var(--text-muted)' }}>
                  <input type="checkbox" checked={scenarios[key]} onChange={() => setScenarios(s => ({ ...s, [key]: !s[key] }))} style={{ accentColor: color, cursor: 'pointer' }} />
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </label>
              ))}
            </div>
          </div>

          <ResponsiveContainer width="100%" height={340}>
            <ComposedChart data={chartData} margin={{ top: 5, right: 10, left: -5, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="tahun" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} dy={5} />
              <YAxis tickFormatter={v => formatShort(v)} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} dx={-5} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#475569', paddingTop: 8 }} iconType="circle" />

              <Area dataKey="ciUpper" stroke="none" fill="#1a659e" fillOpacity={0.06} name="CI Upper" legendType="none" />
              <Area dataKey="ciLower" stroke="none" fill="#1a659e" fillOpacity={0.06} name="CI Lower" legendType="none" />

              <Line type="monotone" dataKey="aktual" stroke="#1a659e" strokeWidth={2.5} dot={{ r: 3.5, fill: '#1a659e', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 5 }} name="Data Aktual" connectNulls={false} />
              <Line type="monotone" dataKey="prediksi" stroke="#FFC400" strokeWidth={2} strokeDasharray="5 3" dot={false} name="Model Fitted" />

              {scenarios.BAU && <Line type="monotone" dataKey="forecastBAU" stroke="#64748b" strokeWidth={2} strokeDasharray="7 3" dot={{ r: 0 }} activeDot={{ r: 4 }} name="BAU" connectNulls={false} />}
              {scenarios.optimistis && <Line type="monotone" dataKey="forecastOpt" stroke="#16a34a" strokeWidth={2.5} strokeDasharray="4 2" dot={{ r: 0 }} activeDot={{ r: 4 }} name="Optimistis" connectNulls={false} />}
              {scenarios.pesimistis && <Line type="monotone" dataKey="forecastPes" stroke="#FF5A29" strokeWidth={2} strokeDasharray="4 2" dot={{ r: 0 }} activeDot={{ r: 4 }} name="Pesimistis" connectNulls={false} />}

              <ReferenceLine y={tab.target.target2030} stroke="#FF5A29" strokeDasharray="5 4" strokeWidth={1.5}
                label={{ value: tab.target.label, fill: '#FF5A29', fontSize: 10, position: 'insideTopLeft', fontWeight: 700 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Side panel: insight + metrics */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Insight card */}
          <div className={`card animate-in insight-strip ${insight.color}`} style={{ border: 'none' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: insight.color === 'danger' ? 'var(--red)' : insight.color === 'success' ? 'var(--success)' : 'var(--warning)', textTransform: 'uppercase', marginBottom: 6 }}>💡 Temuan Proyeksi</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>{insight.headline}</div>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{insight.text}</p>
          </div>

          {/* Key Metrics */}
          <div className="card animate-in">
            <div className="card-title" style={{ marginBottom: 12 }}>Angka Kunci</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {insight.metrics.map((m, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: '#f4f8fc', borderRadius: 10 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>{m.label}</span>
                  <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--blue)' }}>{m.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Info Model + MAPE */}
          <div className="card animate-in">
            <div className="card-title" style={{ marginBottom: 10 }}>Info Model</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[
                { k: 'Metode', v: 'Piecewise Non-Linear GM' },
                { k: 'Periode historis', v: '2000 – 2023' },
                { k: 'Horizon proyeksi', v: '2024 – 2030' },
                { k: 'Skenario', v: 'BAU · Optimistis · Pesimistis' },
              ].map((r, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, paddingBottom: 5, borderBottom: i < 3 ? '1px solid #f0f4f8' : 'none' }}>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{r.k}</span>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 600, textAlign: 'right' }}>{r.v}</span>
                </div>
              ))}

              {/* MAPE Row */}
              {(() => {
                const mape = parseFloat(mapeValues[activeSubTab]);
                const mapeColor = mape < 10 ? 'var(--success)' : mape < 20 ? 'var(--warning)' : 'var(--red)';
                const mapeBg   = mape < 10 ? 'var(--success-bg)' : mape < 20 ? 'var(--warning-bg)' : 'var(--danger-bg)';
                const mapeGrade = mape < 10 ? 'Sangat Baik' : mape < 20 ? 'Baik' : 'Cukup';
                return (
                  <div style={{ marginTop: 8, padding: '10px 12px', background: mapeBg, borderRadius: 10, border: `1px solid ${mapeColor}22` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>MAPE Model</span>
                      <span style={{ fontSize: 11, fontWeight: 700, color: mapeColor, background: 'rgba(255,255,255,0.7)', padding: '2px 8px', borderRadius: 20 }}>{mapeGrade}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                      <span style={{ fontSize: 22, fontWeight: 800, color: mapeColor }}>{mapeValues[activeSubTab]}%</span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>Mean Abs. % Error</span>
                    </div>
                    <div style={{ marginTop: 6, height: 4, background: 'rgba(0,0,0,0.06)', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${Math.min(mape * 3, 100)}%`, background: mapeColor, borderRadius: 4, transition: 'width 0.8s ease' }} />
                    </div>
                    <div style={{ marginTop: 4, fontSize: 10, color: 'var(--text-muted)' }}>Threshold: &lt;10% sangat baik · &lt;20% baik</div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
