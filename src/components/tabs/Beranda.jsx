import { useState, useEffect } from 'react';
import { provinceClusterData, getZoneNumber, zoneCounts } from '../../data/spectralData';
import { recentActivities } from '../../data/industryData';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Area, AreaChart, ReferenceLine } from 'recharts';

const manufakturGrowth = [
  { tahun: '2018', pertumbuhan: 4.27 },
  { tahun: '2019', pertumbuhan: 3.80 },
  { tahun: '2020', pertumbuhan: -2.93 },
  { tahun: '2021', pertumbuhan: 3.67 },
  { tahun: '2022', pertumbuhan: 4.89 },
  { tahun: '2023', pertumbuhan: 4.64 },
  { tahun: '2024', pertumbuhan: 4.21 },
];

const transisiProgress = [
  { label: 'Fase Perencanaan', value: 38, color: '#1a659e' },
  { label: 'Fase Implementasi', value: 18, color: '#16a34a' },
  { label: 'Fase Sertifikasi', value: 6, color: '#FFC400' },
  { label: 'Net-Zero Compliant', value: 2, color: '#8b5cf6' },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 10, padding: '10px 14px', fontSize: 12, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
      <p style={{ fontWeight: 700, marginBottom: 4, color: '#1e293b' }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong>{p.name?.includes('tumbuh') ? '%' : ''}</p>
      ))}
    </div>
  );
};

export default function Beranda() {
  const [loading, setLoading] = useState(true);
  useEffect(() => { setTimeout(() => setLoading(false), 400); }, []);

  const siapCount = provinceClusterData.filter(p => [1, 3].includes(getZoneNumber(p.klaster))).length;
  const avgSkor = Math.round(provinceClusterData.reduce((s, p) => s + p.IKTE, 0) / provinceClusterData.length);

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Memuat data...</div>;

  return (
    <div>
      {/* KPI Row 1 — Main */}
      <div className="stats-grid">
        <div className="stat-card animate-in">
          <div className="stat-card-top">
            <div className="stat-icon blue">🏭</div>
            <span className="stat-trend down">↑ +3,2%</span>
          </div>
          <div className="stat-value">42.314</div>
          <div className="stat-label">Industri Manufaktur Aktif</div>
        </div>
        <div className="stat-card animate-in">
          <div className="stat-card-top">
            <div className="stat-icon red">⚡</div>
            <span className="stat-trend up">Rendah</span>
          </div>
          <div className="stat-value">18%</div>
          <div className="stat-label">Siap Transisi Energi</div>
        </div>
        <div className="stat-card animate-in">
          <div className="stat-card-top">
            <div className="stat-icon orange">🌡️</div>
            <span className="stat-trend up">↑ naik</span>
          </div>
          <div className="stat-value">216 Mt</div>
          <div className="stat-label">Emisi GRK Industri (CO₂eq)</div>
        </div>
        <div className="stat-card animate-in">
          <div className="stat-card-top">
            <div className="stat-icon green">💰</div>
            <span className="stat-trend down">↑ +4,1%</span>
          </div>
          <div className="stat-value">Rp 1.986 T</div>
          <div className="stat-label">Nilai Tambah (PDB Mfg)</div>
        </div>
      </div>

      {/* KPI Row 2 — Secondary */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        <div className="stat-card animate-in">
          <div className="stat-card-top">
            <div className="stat-icon teal">📍</div>
            <span className="stat-trend neutral">{siapCount}/{provinceClusterData.length} prov</span>
          </div>
          <div className="stat-value">{siapCount}</div>
          <div className="stat-label">Provinsi Siap Transisi</div>
        </div>
        <div className="stat-card animate-in">
          <div className="stat-card-top">
            <div className="stat-icon yellow">📊</div>
            <span className="stat-trend up">Di bawah target</span>
          </div>
          <div className="stat-value">{avgSkor}/100</div>
          <div className="stat-label">Rata-rata Skor IKTE</div>
        </div>
        <div className="stat-card animate-in">
          <div className="stat-card-top">
            <div className="stat-icon orange">🛢️</div>
            <span className="stat-trend up">Tinggi</span>
          </div>
          <div className="stat-value">892 PJ</div>
          <div className="stat-label">Konsumsi Energi Fosil</div>
        </div>
        <div className="stat-card animate-in">
          <div className="stat-card-top">
            <div className="stat-icon green">☀️</div>
            <span className="stat-trend up">Target 23%</span>
          </div>
          <div className="stat-value">14%</div>
          <div className="stat-label">Penetrasi EBT Industri</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid-3-2">
        {/* Pertumbuhan manufaktur */}
        <div className="card animate-in">
          <div className="card-header">
            <div>
              <div className="card-title">Pertumbuhan Manufaktur (%)</div>
              <div className="card-subtitle">PDB Industri Pengolahan Non-Migas, 2018–2024</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={manufakturGrowth} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gGrowth" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1a659e" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="#1a659e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="tahun" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} domain={[-4, 7]} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={0} stroke="#FF5A29" strokeDasharray="4 4" strokeWidth={1.5} />
              <Area type="monotone" dataKey="pertumbuhan" name="Pertumbuhan" stroke="#1a659e" fill="url(#gGrowth)" strokeWidth={2.5} dot={{ r: 4, fill: '#1a659e', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Distribusi Zona */}
        <div className="card animate-in">
          <div className="card-header">
            <div>
              <div className="card-title">Distribusi Zona Klaster</div>
              <div className="card-subtitle">Spektral Clustering — 38 Provinsi</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
            {[
              { z: 1, label: 'Unggul + Siap', count: zoneCounts[1], color: '#1a659e' },
              { z: 2, label: 'Unggul + Belum Siap', count: zoneCounts[2], color: '#FFC400' },
              { z: 3, label: 'Berkembang + Siap', count: zoneCounts[3], color: '#16a34a' },
              { z: 4, label: 'Berkembang + Belum Siap', count: zoneCounts[4], color: '#FF5A29' },
            ].map(item => (
              <div key={item.z}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: item.color, display: 'inline-block' }} />
                    Zona {item.z} — {item.label}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 800, color: item.color }}>{item.count} prov</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${(item.count / 38) * 100}%`, background: item.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid-2-1">
        {/* Target Progress */}
        <div className="card animate-in">
          <div className="card-header">
            <div>
              <div className="card-title">Target Ketercapaian Net-Zero 2050</div>
              <div className="card-subtitle">Progres capaian indikator utama kebijakan energi-industri</div>
            </div>
          </div>
          <div style={{ marginBottom: 18 }}>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
              {transisiProgress.map((t, i) => (
                <div key={i} style={{ background: '#f4f8fc', borderRadius: 10, padding: '8px 14px', display: 'flex', gap: 8, alignItems: 'center', flex: 1, minWidth: 130 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: t.color, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>{t.label}</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: t.color }}>{t.value}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { label: 'Pengurangan Emisi NDC 2030', value: 31, target: 29, color: 'green', note: 'Melampaui target minimal NDC' },
              { label: 'Penetrasi EBT di Industri', value: 14, target: 23, color: 'orange', note: 'Target 23% pada 2030' },
              { label: 'Efisiensi Energi Industri', value: 22, target: 17, color: 'purple', note: 'Sudah capai target 2025' },
            ].map((p, i) => (
              <div key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>{p.label}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: p.value >= p.target ? 'var(--success)' : 'var(--warning)' }}>
                    {p.value}% <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>/ target {p.target}%</span>
                  </span>
                </div>
                <div className="progress-bar">
                  <div className={`progress-fill ${p.color}`} style={{ width: `${Math.min(p.value, 100)}%` }} />
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>{p.note}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="card animate-in">
          <div className="card-header">
            <div>
              <div className="card-title">Aktivitas Terkini</div>
              <div className="card-subtitle">Log sistem & pembaruan data</div>
            </div>
          </div>
          <div style={{ maxHeight: 320, overflowY: 'auto' }}>
            {recentActivities.slice(0, 6).map((a, i) => {
              const icons = { policy: '📜', data: '📊', report: '📝', system: '⚙️' };
              const colors = { policy: 'var(--info-bg)', data: 'var(--success-bg)', report: 'var(--warning-bg)', system: '#f4f8fc' };
              return (
                <div key={i} className="timeline-item">
                  <div className="timeline-dot" style={{ background: colors[a.type] || '#f4f8fc' }}>
                    {icons[a.type] || '📌'}
                  </div>
                  <div className="timeline-content">
                    <h4>{a.text}</h4>
                    <p>{a.date}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
