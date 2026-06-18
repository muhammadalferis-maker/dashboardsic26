import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';

const tabs = [
  { path: "/", label: "Beranda", icon: "🏠" },
  { path: "/peta", label: "Peta Zonasi", icon: "🗺️" },
  { path: "/regresi", label: "Analisis Regresi", icon: "📈" },
  { path: "/proyeksi", label: "Proyeksi", icon: "🔮" },
  { path: "/jalur", label: "Analisis Jalur", icon: "🔀" },
  { path: "/profil", label: "Profil Industri", icon: "🏭" },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const getPageTitle = () => {
    const tab = tabs.find(t => t.path === location.pathname);
    return tab ? tab.label : 'Dashboard';
  };

  return (
    <div className="app-layout">
      {/* Sidebar Overlay for Mobile */}
      <div 
        className={`sidebar-overlay ${sidebarOpen ? 'show' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">TT</div>
          <div className="sidebar-brand-text">
            <h1>Net-Zero</h1>
            <p>Manufaktur Indonesia</p>
          </div>
        </div>
        
        <div className="sidebar-nav">
          <div className="sidebar-section-title">Menu Utama</div>
          {tabs.map((tab) => (
            <NavLink
              key={tab.path}
              to={tab.path}
              end={tab.path === "/"}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="icon flex items-center justify-center text-lg">{tab.icon}</span>
              <span>{tab.label}</span>
            </NavLink>
          ))}
        </div>
      </div>

      {/* Main Area */}
      <div className="main-area">
        {/* Header */}
        <div className="header">
          <div className="header-left">
            <button className="mobile-menu-btn" onClick={() => setSidebarOpen(true)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
            <div className="header-title">
              <h2>{getPageTitle()}</h2>
              <p>Transisi atau Tersisih — Kesiapan Manufaktur Indonesia 2050</p>
            </div>
          </div>
          <div className="header-right">
            {/* Kept minimal like ompreng-dashboard */}
            <button className="btn btn-outline btn-sm" onClick={() => window.print()}>
              Export
            </button>
          </div>
        </div>

        {/* Page Content */}
        <div className="page-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
