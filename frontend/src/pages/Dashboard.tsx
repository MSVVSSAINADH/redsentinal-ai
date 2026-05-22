import { Shield, Lock, Users, AlertTriangle, Activity, BarChart2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useEffect, useState } from 'react';

const Dashboard = () => {
    const [stats, setStats] = useState({
        simulations_run: 0,
        weak_passwords: 0,
        phishing_campaigns: 0,
        threat_level: 'None',
        susceptibility_label: 'Safe',
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get(`http://localhost:8000/api/stats/?t=${Date.now()}`);
                setStats(res.data);
            } catch {
                // silently fail
            }
        };
        fetchStats();
        const id = setInterval(fetchStats, 6000);
        return () => clearInterval(id);
    }, []);

    const attackRate = stats.simulations_run > 0
        ? Math.round((stats.weak_passwords / stats.simulations_run) * 100)
        : 0;

    const riskTrend = stats.weak_passwords > 3 || stats.phishing_campaigns > 5 ? 'Increasing' : 'Stable';

    return (
        <div className="space-y-8">
            {/* Page header */}
            <div>
                <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>Dashboard</h1>
                <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    Live metrics from this training session.
                </p>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    label="Attack Success Rate"
                    value={`${attackRate}%`}
                    sub={`${stats.weak_passwords} breaches / ${stats.simulations_run} runs`}
                    icon={<Activity size={16} />}
                    accent="danger"
                />
                <StatCard
                    label="User Risk Trend"
                    value={riskTrend}
                    sub="Based on session data"
                    icon={<AlertTriangle size={16} />}
                    accent={riskTrend === 'Increasing' ? 'warning' : 'success'}
                />
                <StatCard
                    label="AI Susceptibility"
                    value={stats.susceptibility_label}
                    sub="ML model prediction"
                    icon={<Users size={16} />}
                    accent={stats.susceptibility_label === 'Safe' ? 'success' : 'warning'}
                />
                <StatCard
                    label="Model Accuracy"
                    value="94.2%"
                    sub="Behavior & password models"
                    icon={<Shield size={16} />}
                    accent="accent"
                />
            </div>

            {/* Modules */}
            <div>
                <h2 className="text-sm font-semibold mb-3 uppercase tracking-widest"
                    style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                    Training Modules
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <ModuleCard
                        title="Password Attack Simulator"
                        description="Run dictionary, brute-force, mask, and AI-guided cracking against hashed passwords."
                        to="/password-attack"
                        icon={<Lock size={20} />}
                        tag="Attack Engine"
                    />
                    <ModuleCard
                        title="Social Engineering"
                        description="Generate phishing emails, run training scenarios, and analyze suspicious messages."
                        to="/phishing-sim"
                        icon={<Users size={20} />}
                        tag="Phishing Sim"
                    />
                    <ModuleCard
                        title="Chat Phishing Sim"
                        description="Interactive scripted chat simulations — IT scams, CEO fraud, prize notifications."
                        to="/chat-phishing"
                        icon={<BarChart2 size={20} />}
                        tag="Vishing / Smishing"
                    />
                </div>
            </div>

            {/* Quick tips */}
            <div className="rounded-lg p-5" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}>
                <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                    Session Notes
                </h3>
                <ul className="space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                    <li className="flex items-start gap-2">
                        <span className="mt-1 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: 'var(--accent)' }} />
                        Stats reset when the backend server restarts (in-memory session).
                    </li>
                    <li className="flex items-start gap-2">
                        <span className="mt-1 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: 'var(--accent)' }} />
                        All attacks are sandboxed. No real systems are targeted.
                    </li>
                    <li className="flex items-start gap-2">
                        <span className="mt-1 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: 'var(--accent)' }} />
                        Generate an Awareness Report after running simulations for personalized feedback.
                    </li>
                </ul>
            </div>
        </div>
    );
};

/* ─── Sub-components ─── */

const accentColors: Record<string, { bg: string; text: string; border: string }> = {
    danger: { bg: '#f8514912', text: '#f85149', border: '#f8514930' },
    warning: { bg: '#d2992212', text: '#d29922', border: '#d2992230' },
    success: { bg: '#3fb95012', text: '#3fb950', border: '#3fb95030' },
    accent: { bg: '#4f6ef712', text: '#4f6ef7', border: '#4f6ef730' },
};

const StatCard = ({ label, value, sub, icon, accent }: {
    label: string; value: string; sub: string; icon: React.ReactNode; accent: string;
}) => {
    const colors = accentColors[accent] || accentColors.accent;
    return (
        <div className="rounded-lg p-4" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}>
            <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{label}</span>
                <span className="p-1.5 rounded" style={{ background: colors.bg, color: colors.text }}>
                    {icon}
                </span>
            </div>
            <p className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>{value}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{sub}</p>
        </div>
    );
};

const ModuleCard = ({ title, description, to, icon, tag }: {
    title: string; description: string; to: string; icon: React.ReactNode; tag: string;
}) => (
    <Link
        to={to}
        className="group rounded-lg p-5 flex flex-col gap-3 transition-colors duration-150"
        style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}
        onMouseEnter={e => (e.currentTarget.style.borderColor = '#4f6ef750')}
        onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border-default)')}
    >
        <div className="flex items-center justify-between">
            <span className="p-2 rounded" style={{ background: '#4f6ef715', color: '#4f6ef7' }}>
                {icon}
            </span>
            <span className="text-xs px-2 py-0.5 rounded font-medium"
                style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)', fontSize: '10px' }}>
                {tag}
            </span>
        </div>
        <div>
            <h3 className="font-semibold text-sm mb-1 group-hover:text-white transition-colors"
                style={{ color: 'var(--text-primary)' }}>{title}</h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{description}</p>
        </div>
        <div className="flex items-center gap-1 text-xs font-medium mt-auto"
            style={{ color: 'var(--accent)' }}>
            Open module <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
        </div>
    </Link>
);

export default Dashboard;
