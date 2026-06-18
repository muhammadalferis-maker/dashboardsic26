import { useState, useEffect, useMemo } from 'react';
import { generateIndustryData } from '../../data/industryData';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { formatNumber } from '../../utils/helpers';

export default function ProfilIndustri() {
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterSektor, setFilterSektor] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const perPage = 10;

  const allData = useMemo(() => generateIndustryData(), []);
  useEffect(() => { setTimeout(() => setLoading(false), 500); }, []);

  const filtered = useMemo(() => {
    return allData.filter(d => {
      if (search && !d.nama.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterSektor !== 'all' && d.sektor !== filterSektor) return false;
      if (filterStatus !== 'all' && d.status !== filterStatus) return false;
      return true;
    });
  }, [allData, search, filterSektor, filterStatus]);

  const totalPages = Math.ceil(filtered.length / perPage);
  const pageData = filtered.slice((page - 1) * perPage, page * perPage);

  const sektors = [...new Set(allData.map(d => d.sektor))].sort();

  if (loading) return <div className="page-content"><div style={{padding: 20}}>Loading...</div></div>;

  return (
    <div>
      <div className="card animate-in" style={{ marginBottom: 20 }}>
        <div className="card-header" style={{ marginBottom: 0 }}>
          <div style={{ display: 'flex', gap: 15, flexWrap: 'wrap', width: '100%' }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <input 
                value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} 
                placeholder="Cari perusahaan..." 
                style={{ width: '100%', padding: '10px 14px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', background: 'var(--cream-light)', fontSize: 13 }}
              />
            </div>
            <select 
              value={filterSektor} onChange={e => { setFilterSektor(e.target.value); setPage(1); }} 
              style={{ padding: '10px 14px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', background: 'var(--cream-light)', fontSize: 13, outline: 'none' }}
            >
              <option value="all">Semua Sektor</option>
              {sektors.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select 
              value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }} 
              style={{ padding: '10px 14px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', background: 'var(--cream-light)', fontSize: 13, outline: 'none' }}
            >
              <option value="all">Semua Status</option>
              <option value="Siap">Siap Transisi</option>
              <option value="Proses">Dalam Proses</option>
              <option value="Belum">Belum Siap</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card animate-in table-wrapper">
        <div className="card-header">
          <div>
            <div className="card-title">Daftar Industri Manufaktur</div>
            <div className="card-subtitle">{filtered.length} perusahaan ditemukan</div>
          </div>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>No</th>
              <th>Perusahaan</th>
              <th>Provinsi</th>
              <th>Sektor</th>
              <th>Produksi (t/th)</th>
              <th>Emisi (tCO₂)</th>
              <th>Status</th>
              <th>Skor</th>
            </tr>
          </thead>
          <tbody>
            {pageData.map((d, i) => (
              <tr key={d.id} onClick={() => setSelected(d)} style={{ cursor: 'pointer' }}>
                <td>{(page - 1) * perPage + i + 1}</td>
                <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{d.nama}</td>
                <td>{d.provinsi}</td>
                <td>{d.sektor}</td>
                <td style={{ fontFamily: 'monospace' }}>{formatNumber(d.produksi)}</td>
                <td style={{ fontFamily: 'monospace', color: 'var(--danger)' }}>{formatNumber(d.emisi)}</td>
                <td>
                  <span className={`badge ${d.status === 'Siap' ? 'success' : d.status === 'Proses' ? 'warning' : 'danger'}`}>
                    {d.status}
                  </span>
                </td>
                <td style={{ fontWeight: 700, color: d.skor >= 60 ? 'var(--success)' : d.skor >= 40 ? 'var(--warning)' : 'var(--danger)' }}>{d.skor}</td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {/* Pagination minimal */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Halaman {page} dari {totalPages}</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-sm btn-outline" onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>Prev</button>
            <button className="btn btn-sm btn-outline" onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages}>Next</button>
          </div>
        </div>
      </div>

      {/* Modal / Drawer Minimal */}
      {selected && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setSelected(null)}>
          <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', padding: 30, width: '100%', maxWidth: 700, maxHeight: '90vh', overflowY: 'auto', position: 'relative' }} onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelected(null)} style={{ position: 'absolute', top: 20, right: 20, background: 'var(--cream-light)', border: 'none', borderRadius: '50%', width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)' }}>✕</button>
            
            <h3 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 5 }}>{selected.nama}</h3>
            <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
              <span className="badge info">{selected.sektor}</span>
              <span className={`badge ${selected.status === 'Siap' ? 'success' : selected.status === 'Proses' ? 'warning' : 'danger'}`}>{selected.status}</span>
            </div>

            <div className="grid-2">
              <div style={{ padding: 15, background: 'var(--cream-light)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 5 }}>Detail Lokasi</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{selected.kota}, {selected.provinsi}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>Berdiri: {selected.tahunBerdiri}</div>
              </div>
              <div style={{ padding: 15, background: 'var(--cream-light)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 5 }}>Skor Kesiapan</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--blue)' }}>{selected.skor} <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>/100</span></div>
              </div>
            </div>

            <div className="grid-2">
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 10 }}>Tren Emisi Historis</div>
                <ResponsiveContainer width="100%" height={140}>
                  <LineChart data={selected.emisiTrend.map((v, i) => ({ year: 2020 + i, val: v }))}>
                    <XAxis dataKey="year" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip formatter={v => formatNumber(v) + ' tCO₂'} contentStyle={{ borderRadius: 8, border: '1px solid var(--border-color)', fontSize: 12 }} />
                    <Line type="monotone" dataKey="val" stroke="var(--danger)" strokeWidth={2} dot={{ r: 3, fill: 'var(--danger)' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 10, textAlign: 'center' }}>Bauran Energi</div>
                <ResponsiveContainer width="100%" height={140}>
                  <PieChart>
                    <Pie data={[{ name: 'EBT', value: selected.energyMix.ebt }, { name: 'Fosil', value: selected.energyMix.fosil }]}
                      cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={2} dataKey="value" stroke="none">
                      <Cell fill="var(--success)" /><Cell fill="var(--danger)" />
                    </Pie>
                    <Tooltip formatter={v => v + '%'} contentStyle={{ borderRadius: 8, border: '1px solid var(--border-color)', fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
