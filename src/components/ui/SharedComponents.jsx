import { exportToPNG, exportToExcel, exportToPDF, importFromExcel } from '../../utils/helpers';
import { useRef } from 'react';

// Skeleton loader
export function Skeleton({ className = "", height = "h-6", width = "w-full" }) {
  return <div className={`skeleton ${height} ${width} ${className}`} />;
}

export function CardSkeleton() {
  return (
    <div className="card-clean p-6 space-y-4">
      <Skeleton height="h-4" width="w-1/3" />
      <Skeleton height="h-10" width="w-2/3" />
      <Skeleton height="h-3" width="w-1/2" />
    </div>
  );
}

// KPI Card
export function KPICard({ title, value, badge, badgeColor = "green", icon, trend, delay = 0 }) {
  const badgeColors = {
    green: { bg: '#dcfce7', text: '#16a34a' },
    red: { bg: '#fee2e2', text: '#dc2626' },
    amber: { bg: '#fef3c7', text: '#d97706' },
    blue: { bg: '#e0f2fe', text: '#0284c7' }
  };
  
  const c = badgeColors[badgeColor] || badgeColors.blue;

  return (
    <div
      className="card-clean animate-fade-in p-5 cursor-default relative overflow-hidden"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#1a659e] to-[#FFC400] opacity-0 hover:opacity-100 transition-opacity" />
      
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          {title}
        </span>
        {icon && (
          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-xl shadow-sm border border-slate-100">
            {icon}
          </div>
        )}
      </div>
      <div className="flex items-end gap-3 mb-2">
        <span className="text-2xl font-extrabold text-slate-800 tracking-tight">
          {value}
        </span>
        {trend && (
          <span className={`text-sm font-bold pb-1 ${trend === 'up' ? 'text-red-500' : 'text-green-500'}`}>
            {trend === 'up' ? '↑' : '↓'}
          </span>
        )}
      </div>
      {badge && (
        <span
          className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full mt-1"
          style={{ backgroundColor: c.bg, color: c.text }}
        >
          {badge}
        </span>
      )}
    </div>
  );
}

// Progress bar
export function ProgressBar({ label, value, max, color = "#1a659e", description, delay = 0 }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="animate-fade-in mb-5" style={{ animationDelay: `${delay}ms` }}>
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-bold text-slate-700">{label}</span>
        <span className="text-sm font-extrabold" style={{ color }}>{pct.toFixed(0)}%</span>
      </div>
      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden shadow-inner">
        <div 
          className="h-full rounded-full progress-bar-fill relative" 
          style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}, ${color}dd)` }}
        >
          <div className="absolute inset-0 bg-white/20 w-full animate-[shimmer_2s_infinite]" />
        </div>
      </div>
      {description && (
        <p className="text-[11px] font-medium text-slate-500 mt-1.5">{description}</p>
      )}
    </div>
  );
}

// Export buttons
export function ExportButtons({ elementId, data, filename = "export", title = "Data" }) {
  const fileInputRef = useRef(null);

  const btnClass = "flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg text-slate-600 hover:text-slate-900 hover:border-slate-300 hover:shadow-sm transition-all";

  return (
    <div className="flex flex-wrap gap-2">
      {data && (
        <button onClick={() => exportToExcel(data, filename)} className={btnClass}>
          <span className="text-[#16a34a]">📊</span> Excel
        </button>
      )}
      {elementId && (
        <>
          <button onClick={() => exportToPNG(elementId, filename)} className={btnClass}>
            <span className="text-[#1a659e]">🖼️</span> PNG
          </button>
          <button onClick={() => exportToPDF(elementId, filename, title)} className={btnClass}>
            <span className="text-[#dc2626]">📄</span> PDF
          </button>
        </>
      )}
      <button onClick={() => fileInputRef.current?.click()} className={btnClass}>
        <span className="text-[#FFC400]">📥</span> Import
      </button>
      <input
        ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" className="hidden"
        onChange={async (e) => {
          const file = e.target.files[0];
          if (file) {
            try {
              const result = await importFromExcel(file);
              alert(`Berhasil mengimpor ${Object.keys(result).length} sheet dari ${file.name}`);
            } catch (err) {
              alert('Gagal mengimpor file: ' + err.message);
            }
            e.target.value = '';
          }
        }}
      />
    </div>
  );
}

// Status badge
export function StatusBadge({ status }) {
  const colors = {
    "Siap": { bg: "#dcfce7", text: "#16a34a", border: "#bbf7d0" },
    "Proses": { bg: "#fef3c7", text: "#d97706", border: "#fde68a" },
    "Belum": { bg: "#fee2e2", text: "#dc2626", border: "#fecaca" }
  };
  const c = colors[status] || colors["Belum"];
  return (
    <span 
      className="px-2.5 py-1 rounded-md text-[11px] font-bold border" 
      style={{ backgroundColor: c.bg, color: c.text, borderColor: c.border }}
    >
      {status}
    </span>
  );
}

// Zone badge
export function ZoneBadge({ zone }) {
  const configs = {
    1: { bg: "#eff6ff", text: "#1a659e", border: "#bfdbfe", label: "Zona 1", icon: "🔵" },
    2: { bg: "#fef9c3", text: "#a16207", border: "#fef08a", label: "Zona 2", icon: "🟡" },
    3: { bg: "#f0fdf4", text: "#16a34a", border: "#bbf7d0", label: "Zona 3", icon: "🟢" },
    4: { bg: "#fef2f2", text: "#dc2626", border: "#fecaca", label: "Zona 4", icon: "🔴" }
  };
  const c = configs[zone] || configs[4];
  return (
    <span 
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shadow-sm" 
      style={{ backgroundColor: c.bg, color: c.text, borderColor: c.border }}
    >
      {c.icon} {c.label}
    </span>
  );
}

// Score gauge
export function ScoreGauge({ score, max = 100, size = 100 }) {
  const pct = (score / max) * 100;
  const color = pct >= 60 ? '#16a34a' : pct >= 40 ? '#FFC400' : '#dc2626';
  const circumference = 2 * Math.PI * 40;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center bg-white rounded-full shadow-sm border border-slate-100 p-1" style={{ width: size, height: size }}>
      <svg width="100%" height="100%" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#f1f5f9" strokeWidth="8" />
        <circle
          cx="50" cy="50" r="40" fill="none" stroke={color} strokeWidth="8"
          strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
          transform="rotate(-90 50 50)"
          style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)' }}
        />
      </svg>
      <div className="absolute text-center flex flex-col items-center justify-center">
        <span className="text-xl font-black" style={{ color }}>{score}</span>
        <span className="text-[10px] font-bold text-slate-400 block -mt-1">/ {max}</span>
      </div>
    </div>
  );
}
