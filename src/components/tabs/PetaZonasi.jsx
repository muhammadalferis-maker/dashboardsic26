import { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, GeoJSON, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { provinceClusterData, getZoneNumber, getZoneLabel, zoneCounts } from '../../data/spectralData';
import { generateCompanyLocations } from '../../data/industryData';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const GEOJSON_URL = "https://raw.githubusercontent.com/superpikar/indonesia-geojson/master/indonesia.geojson";

const zoneColors = { 1: '#1a659e', 2: '#FFC400', 3: '#16a34a', 4: '#FF5A29' };
const zoneBadge = { 1: 'info', 2: 'warning', 3: 'success', 4: 'danger' };

// Dummy capaian data per province for enrichment
const dummyCapaian = {
  "DKI Jakarta": { ebt: 28, efisiensi: 34, rencana: "Ada", investasi: "Rp 3,8 T", program: ["Solar Rooftop", "EV Charging", "Green Factory"] },
  "Jawa Barat": { ebt: 22, efisiensi: 28, rencana: "Ada", investasi: "Rp 2,1 T", program: ["PLTS Atap", "Boiler Biomassa"] },
  "Jawa Tengah": { ebt: 18, efisiensi: 22, rencana: "Ada", investasi: "Rp 1,4 T", program: ["PLTS", "Audit Energi"] },
  "Jawa Timur": { ebt: 20, efisiensi: 25, rencana: "Ada", investasi: "Rp 1,9 T", program: ["Biogas", "Wind Power"] },
  "Banten": { ebt: 21, efisiensi: 26, rencana: "Ada", investasi: "Rp 1,6 T", program: ["PLTS Atap", "CHP"] },
  "DI Yogyakarta": { ebt: 30, efisiensi: 35, rencana: "Ada", investasi: "Rp 0,4 T", program: ["PLTS", "Efisiensi Motor"] },
};

const getCapaian = (provinsi) => dummyCapaian[provinsi] || {
  ebt: Math.round(5 + Math.random() * 15),
  efisiensi: Math.round(10 + Math.random() * 20),
  rencana: Math.random() > 0.5 ? "Ada" : "Tidak Ada",
  investasi: `Rp ${(Math.random() * 0.8 + 0.1).toFixed(1)} T`,
  program: ["Program Transisi Awal"]
};

// Mapping GeoJSON state names to our data names
const nameMapping = {
  "Yogyakarta": "DI Yogyakarta",
  "Bangka-Belitung": "Kepulauan Bangka Belitung",
  "Jakarta Raya": "DKI Jakarta"
};

export default function PetaZonasi() {
  const [geoData, setGeoData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filterZone, setFilterZone] = useState("all");

  const companyLocations = useMemo(() => generateCompanyLocations(), []);

  useEffect(() => {
    fetch(GEOJSON_URL)
      .then(r => r.json())
      .then(data => { setGeoData(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const matchProv = (name) => {
    const mapped = nameMapping[name] || name;
    return provinceClusterData.find(p => p.provinsi === mapped);
  };

  const geoStyle = (feature) => {
    const name = feature.properties?.state || "";
    const pd = matchProv(name);
    if (!pd) return { fillColor: '#dde6ef', weight: 1, color: '#fff', fillOpacity: 0.5 };
    const zone = getZoneNumber(pd.klaster);
    if (filterZone !== "all" && zone !== Number(filterZone))
      return { fillColor: '#dde6ef', weight: 1, color: '#fff', fillOpacity: 0.4 };
    return { fillColor: zoneColors[zone], weight: 1.5, color: '#ffffff', fillOpacity: 0.85 };
  };

  const onEachFeature = (feature, layer) => {
    const name = feature.properties?.state || "";
    const pd = matchProv(name);
    if (!pd) return;
    layer.on({
      click: () => setSelected(pd),
      mouseover: (e) => { e.target.setStyle({ weight: 2.5, fillOpacity: 1 }); },
      mouseout: (e) => { e.target.setStyle({ weight: 1.5, fillOpacity: 0.85 }); }
    });
    layer.bindTooltip(`<b>${pd.provinsi}</b><br/>IKTE: ${pd.IKTE.toFixed(1)} · Zona ${getZoneNumber(pd.klaster)}`, { className: 'custom-leaflet-tooltip' });
  };

  const selectedZone = selected ? getZoneNumber(selected.klaster) : null;
  const capaian = selected ? getCapaian(selected.provinsi) : null;

  const summaryChartData = selected ? [
    { name: 'IKTE', val: selected.IKTE, fill: '#1a659e' },
    { name: 'IKE', val: selected.IKE, fill: '#16a34a' },
    { name: 'IIEB', val: selected.IIEB, fill: '#FFC400' },
    { name: 'IKP', val: selected.IKP, fill: '#FF5A29' },
  ] : [];

  return (
    <div>
      {/* Filter + Zone Summary */}
      <div className="card animate-in" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>Filter Zona:</span>
            {['all', '1', '2', '3', '4'].map(z => (
              <button key={z} onClick={() => setFilterZone(z)}
                className={filterZone === z ? 'tab active' : 'tab'}
                style={{ padding: '5px 12px', fontSize: 12, marginBottom: 0 }}>
                {z === 'all' ? 'Semua' : `Zona ${z}`}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {Object.entries(zoneCounts).map(([z, count]) => (
              <div key={z} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: zoneColors[z], display: 'inline-block', boxShadow: `0 0 6px ${zoneColors[z]}66` }} />
                <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>Zona {z}: <strong style={{ color: zoneColors[z] }}>{count}</strong></span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Map + Detail */}
      <div className={`grid-${selected ? '2-1' : '1'}`} style={{ gridTemplateColumns: selected ? '2fr 1fr' : '1fr' }}>
        <div className="card animate-in" style={{ padding: 8 }}>
          {loading ? (
            <div style={{ height: 520, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
              Memuat peta...
            </div>
          ) : (
            <MapContainer center={[-2.5, 118]} zoom={5} style={{ height: 520, borderRadius: 12, zIndex: 1, background: 'var(--cream-light)' }}>
              {/* <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" /> */}
              {geoData && (
                <GeoJSON key={filterZone} data={geoData} style={geoStyle} onEachFeature={onEachFeature} />
              )}
              {companyLocations.map(loc => {
                const isSiap = loc.status === "Siap";
                const isProses = loc.status === "Proses";
                return (
                  <CircleMarker
                    key={loc.id} center={[loc.lat, loc.lng]} radius={4.5}
                    fillColor={isSiap ? "var(--success)" : isProses ? "var(--warning)" : "var(--danger)"}
                    fillOpacity={0.95} color="#fff" weight={1.5}
                  >
                    <Popup>
                      <div style={{ fontSize: 12 }}>
                        <strong style={{ color: 'var(--text-primary)' }}>{loc.nama}</strong><br/>
                        <span style={{ color: 'var(--text-muted)' }}>{loc.sektor}</span><br/>
                        <span className={`badge ${isSiap ? 'success' : isProses ? 'warning' : 'danger'}`} style={{ marginTop: 6, display: 'inline-block' }}>
                          {loc.status} Transisi
                        </span>
                      </div>
                    </Popup>
                  </CircleMarker>
                );
              })}
            </MapContainer>
          )}
        </div>

        {selected && (
          <div className="card animate-in" style={{ position: 'relative', overflowY: 'auto', maxHeight: 540 }}>
            <button onClick={() => setSelected(null)}
              style={{ position: 'absolute', top: 14, right: 14, width: 28, height: 28, background: '#f0f4f8', border: 'none', borderRadius: '50%', cursor: 'pointer', color: '#64748b', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>

            <div style={{ marginBottom: 12 }}>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 6 }}>{selected.provinsi}</h3>
              <span className={`badge ${zoneBadge[selectedZone]}`}>Zona {selectedZone} — {getZoneLabel(selectedZone)}</span>
            </div>

            {/* Mini bar chart */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>Indeks Kesiapan</div>
              <ResponsiveContainer width="100%" height={100}>
                <BarChart data={summaryChartData} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis dataKey="name" type="category" width={38} tick={{ fontSize: 11, fontWeight: 600, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={v => v.toFixed(1)} contentStyle={{ borderRadius: 8, fontSize: 12, border: '1px solid #e0e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }} />
                  <Bar dataKey="val" radius={[0, 4, 4, 0]} barSize={14}
                    label={{ position: 'right', fontSize: 10, fontWeight: 700, fill: '#475569', formatter: v => v.toFixed(0) }}>
                    {summaryChartData.map((d, i) => <rect key={i} fill={d.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Key metrics */}
            <div className="grid-2" style={{ marginBottom: 14, gap: 8 }}>
              {[
                { l: 'KITPDB', v: selected.KITPDB.toFixed(1) + '%' },
                { l: 'PDRB/kap', v: 'Rp' + Math.round(selected.PDRB / 1000) + 'jt' },
                { l: 'Kap. EBT', v: selected.KEBTT + ' MW' },
                { l: 'Skor Industri', v: (selected.skorIndustri * 100).toFixed(0) },
              ].map((m, i) => (
                <div key={i} style={{ background: '#f4f8fc', borderRadius: 10, padding: '8px 12px' }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{m.l}</div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-primary)' }}>{m.v}</div>
                </div>
              ))}
            </div>

            {/* Capaian Transisi */}
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 10 }}>Capaian Transisi</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { label: 'Penetrasi EBT', value: capaian.ebt, color: '#16a34a' },
                  { label: 'Efisiensi Energi', value: capaian.efisiensi, color: '#1a659e' },
                ].map((t, i) => (
                  <div key={i}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{t.label}</span>
                      <span style={{ color: t.color }}>{t.value}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${t.value}%`, background: t.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Programs */}
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>Program Aktif</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {capaian.program.map((p, i) => (
                  <span key={i} className="badge info">{p}</span>
                ))}
              </div>
            </div>

            {/* Investasi */}
            <div className="insight-strip" style={{ marginTop: 14 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--blue)', textTransform: 'uppercase', marginBottom: 3 }}>Rencana Transisi</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                {capaian.rencana} · Investasi {capaian.investasi}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="card animate-in" style={{ marginTop: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Klaster Provinsi:</span>
            {[
              { z: 1, label: 'Zona 1 (Unggul & Siap)' },
              { z: 2, label: 'Zona 2 (Unggul & Belum Siap)' },
              { z: 3, label: 'Zona 3 (Berkembang & Siap)' },
              { z: 4, label: 'Zona 4 (Berkembang & Belum Siap)' },
            ].map(item => (
              <div key={item.z} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 14, height: 14, borderRadius: 3, background: zoneColors[item.z], display: 'inline-block', boxShadow: `0 2px 6px ${zoneColors[item.z]}55` }} />
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)' }}>{item.label}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', borderLeft: '1px solid var(--border-color)', paddingLeft: 16 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Titik Industri:</span>
            {[
              { label: 'Siap Transisi', color: 'var(--success)' },
              { label: 'Dalam Proses', color: 'var(--warning)' },
              { label: 'Belum Siap', color: 'var(--danger)' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: item.color, border: '1px solid #fff', display: 'inline-block' }} />
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)' }}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
