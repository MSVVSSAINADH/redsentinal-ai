import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { useState } from 'react';
import Dashboard from './pages/Dashboard';
import PasswordAttack from './pages/PasswordAttack';
import PhishingSim from './pages/PhishingSim';
import ChatPhishing from './pages/ChatPhishing';
import Report from './pages/Report';
import { Menu, Shield, Lock, Users, BarChart2, MessageSquare, X, ChevronRight } from 'lucide-react';

const navItems = [
  { to: '/', icon: <Shield size={17} />, label: 'Dashboard', exact: true },
  { to: '/password-attack', icon: <Lock size={17} />, label: 'Password Attacks' },
  { to: '/phishing-sim', icon: <Users size={17} />, label: 'Social Engineering' },
  { to: '/chat-phishing', icon: <MessageSquare size={17} />, label: 'Chat Phishing' },
  { to: '/report', icon: <BarChart2 size={17} />, label: 'Awareness Report' },
];

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <Router>
      <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg-base)', color: 'var(--text-primary)' }}>

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside className={`
          fixed inset-y-0 left-0 z-50 flex flex-col w-60
          md:static md:translate-x-0 md:flex
          transition-transform duration-200 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `} style={{ background: 'var(--bg-surface)', borderRight: '1px solid var(--border-default)' }}>

          {/* Brand */}
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid var(--border-default)' }}>
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{ background: '#4f6ef720', border: '1px solid #4f6ef740' }}>
                <Shield size={15} style={{ color: 'var(--accent)' }} />
              </div>
              <span className="font-semibold text-sm tracking-tight" style={{ color: 'var(--text-primary)' }}>
                RedSentinel AI
              </span>
              <span className="text-xs px-1.5 py-0.5 rounded font-medium" style={{ background: '#4f6ef720', color: 'var(--accent)', fontSize: '10px' }}>
                LAB
              </span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-1 rounded"
              style={{ color: 'var(--text-muted)' }}
            >
              <X size={16} />
            </button>
          </div>

          {/* Section label */}
          <div className="px-5 pt-5 pb-1">
            <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)', fontSize: '10px', letterSpacing: '0.1em' }}>
              Modules
            </span>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium
                  transition-colors duration-150 group relative
                  ${isActive
                    ? 'text-white'
                    : 'hover:text-white'
                  }
                `}
                style={({ isActive }) => isActive
                  ? { background: '#4f6ef718', color: 'white', borderLeft: '2px solid var(--accent)', paddingLeft: '10px' }
                  : { color: 'var(--text-secondary)' }
                }
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="flex-1">{item.label}</span>
                <ChevronRight size={13} className="opacity-0 group-hover:opacity-40 transition-opacity shrink-0" />
              </NavLink>
            ))}
          </nav>

          {/* Footer */}
          <div className="px-5 py-4" style={{ borderTop: '1px solid var(--border-default)' }}>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              v1.0 · Lab Environment Only
            </p>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

          {/* Training banner */}
          <div className="flex items-center justify-center gap-2 py-2 px-4 text-xs font-medium shrink-0"
            style={{ background: '#2a1a0a', color: '#d29922', borderBottom: '1px solid #3d2a0c' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-600 status-pulse shrink-0" />
            Controlled Training Environment — All data is simulated. No real attacks are performed.
          </div>

          {/* Top bar (mobile) */}
          <header className="md:hidden flex items-center gap-3 px-4 py-3 shrink-0"
            style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-default)' }}>
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 rounded"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Menu size={20} />
            </button>
            <span className="font-semibold text-sm">RedSentinel AI</span>
          </header>

          {/* Page content */}
          <main className="flex-1 overflow-x-hidden overflow-y-auto" style={{ background: 'var(--bg-base)' }}>
            <div className="max-w-6xl mx-auto px-6 py-8">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/password-attack" element={<PasswordAttack />} />
                <Route path="/phishing-sim" element={<PhishingSim />} />
                <Route path="/chat-phishing" element={<ChatPhishing />} />
                <Route path="/report" element={<Report />} />
              </Routes>
            </div>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
