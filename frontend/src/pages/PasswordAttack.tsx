import { useState, useRef, useEffect } from 'react';
import { Lock, Unlock, Play, RefreshCw, AlertCircle, Activity, AlertTriangle, Terminal, ChevronDown } from 'lucide-react';
import axios from 'axios';

/* ─── Shared styles ─── */
const cardStyle = {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border-default)',
};
const inputStyle = {
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border-default)',
    color: 'var(--text-primary)',
    borderRadius: '6px',
    padding: '8px 12px',
    width: '100%',
    outline: 'none',
    transition: 'border-color 0.15s',
};
const labelStyle = {
    display: 'block',
    fontSize: '12px',
    fontWeight: '500',
    color: 'var(--text-secondary)',
    marginBottom: '6px',
};

const PasswordAttack = () => {
    const [targetHash, setTargetHash] = useState('');
    const [attackType, setAttackType] = useState('dictionary');
    const [hashType, setHashType] = useState('md5');
    const [maxLength, setMaxLength] = useState(4);
    const [useRules, setUseRules] = useState(false);
    const [isRunning, setIsRunning] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState('');
    const [logs, setLogs] = useState<string[]>([]);
    const [hintName, setHintName] = useState('');
    const [hintYear, setHintYear] = useState('');
    const [hintCompany, setHintCompany] = useState('');
    const logsIntervalRef = useRef<any>(null);
    const logsBottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        logsBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [logs]);

    const startSimulationLog = () => {
        setLogs([]);
        if (logsIntervalRef.current) clearInterval(logsIntervalRef.current);
        logsIntervalRef.current = setInterval(() => {
            const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
            const rand = Array.from({ length: 8 + Math.floor(Math.random() * 8) }, () =>
                chars[Math.floor(Math.random() * chars.length)]
            ).join('');
            const method = attackType === 'dictionary' ? 'DICT' : attackType === 'mask' ? 'MASK' : 'BRUTE';
            setLogs(prev => {
                const next = [...prev, `[${new Date().toLocaleTimeString()}] ${method} :: ${rand} → NO MATCH`];
                return next.length > 25 ? next.slice(-25) : next;
            });
        }, 60);
    };

    const stopSimulationLog = (success: boolean, password?: string) => {
        if (logsIntervalRef.current) clearInterval(logsIntervalRef.current);
        if (success && password) {
            setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ✓ CRACKED :: "${password}"`]);
        } else {
            setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ✗ END :: Exhausted or timeout.`]);
        }
    };

    const runAttack = async () => {
        if (!targetHash.trim()) { setError('Please enter a target hash.'); return; }
        setIsRunning(true); setError(''); setResult(null);
        startSimulationLog();
        try {
            const res = await axios.post('http://localhost:8000/api/password/attack', {
                target_hash: targetHash,
                hash_type: hashType,
                attack_type: attackType,
                max_length: maxLength,
                use_rules: useRules,
                hints: { name: hintName, year: hintYear, company: hintCompany },
            });
            setResult(res.data);
            stopSimulationLog(res.data.cracked, res.data.password);
        } catch {
            setError('Attack failed or backend unreachable. Ensure the server is running.');
            stopSimulationLog(false);
        } finally {
            setIsRunning(false);
        }
    };

    const riskColor = (r: string) => r === 'Critical' ? '#f85149' : r === 'High' ? '#f97316' : r === 'Medium' ? '#d29922' : '#3fb950';

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>Password Attack Simulator</h1>
                <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    Test password strength against dictionary, brute-force, mask, and AI-guided attacks.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Config Panel */}
                <div className="rounded-lg p-6 space-y-5" style={cardStyle}>
                    <div className="flex items-center gap-2 pb-4" style={{ borderBottom: '1px solid var(--border-default)' }}>
                        <Lock size={16} style={{ color: 'var(--accent)' }} />
                        <h2 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Attack Configuration</h2>
                    </div>

                    {/* Target hash */}
                    <div>
                        <label style={labelStyle}>Target Hash</label>
                        <input
                            style={{ ...inputStyle, fontFamily: 'var(--font-mono, monospace)', fontSize: '12px' }}
                            value={targetHash}
                            onChange={e => setTargetHash(e.target.value)}
                            placeholder="Paste MD5 / SHA-256 / Bcrypt hash..."
                            onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
                            onBlur={e => (e.target.style.borderColor = 'var(--border-default)')}
                        />
                    </div>

                    {/* Hash + Attack type */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label style={labelStyle}>Hash Algorithm</label>
                            <div className="relative">
                                <select
                                    value={hashType}
                                    onChange={e => setHashType(e.target.value)}
                                    style={{ ...inputStyle, appearance: 'none', paddingRight: '32px', cursor: 'pointer' }}
                                >
                                    <option value="md5">MD5</option>
                                    <option value="sha256">SHA-256</option>
                                    <option value="bcrypt">Bcrypt</option>
                                </select>
                                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                            </div>
                        </div>
                        <div>
                            <label style={labelStyle}>Attack Method</label>
                            <div className="relative">
                                <select
                                    value={attackType}
                                    onChange={e => setAttackType(e.target.value)}
                                    style={{ ...inputStyle, appearance: 'none', paddingRight: '32px', cursor: 'pointer' }}
                                >
                                    <option value="dictionary">Dictionary</option>
                                    <option value="bruteforce">Brute Force</option>
                                    <option value="ai_guided">AI-Guided</option>
                                    <option value="mask">Mask Attack</option>
                                </select>
                                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                            </div>
                        </div>
                    </div>

                    {/* Method-specific options */}
                    {attackType === 'dictionary' && (
                        <div className="rounded-md p-4" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input type="checkbox" checked={useRules} onChange={e => setUseRules(e.target.checked)}
                                    className="w-4 h-4 rounded" />
                                <span className="text-sm" style={{ color: 'var(--text-primary)' }}>Enable Rule-Based Mutations</span>
                            </label>
                            <p className="text-xs mt-2 ml-7" style={{ color: 'var(--text-muted)' }}>
                                Applies Best64-style rules: capitalization, leet speak, numeric appending.
                            </p>
                        </div>
                    )}

                    {attackType === 'bruteforce' && (
                        <div className="rounded-md p-4 space-y-3" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
                            <div className="flex items-center justify-between">
                                <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                                    Max Length
                                </label>
                                <span className="text-sm font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>
                                    {maxLength} chars
                                </span>
                            </div>
                            <input type="range" min={1} max={6} value={maxLength}
                                onChange={e => setMaxLength(+e.target.value)} className="w-full" />
                            <div className="grid grid-cols-2 gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                                <div>Combinations: <span style={{ color: 'var(--text-secondary)' }}>{Math.pow(62, maxLength).toLocaleString()}</span></div>
                                <div>Est. time: <span style={{ color: Math.pow(62, maxLength) / 100000 > 60 ? '#f85149' : '#3fb950' }}>
                                    {(() => {
                                        const s = Math.pow(62, maxLength) / 100000;
                                        if (s < 60) return '< 1 min';
                                        if (s < 3600) return `~${Math.ceil(s / 60)} min`;
                                        return `~${(s / 3600).toFixed(1)} hrs`;
                                    })()}
                                </span></div>
                            </div>
                        </div>
                    )}

                    {attackType === 'ai_guided' && (
                        <div className="rounded-md p-4 space-y-3" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
                            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)', letterSpacing: '0.08em' }}>
                                Target Hints (AI Seed Data)
                            </p>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label style={{ ...labelStyle, fontSize: '11px' }}>Name / Keyword</label>
                                    <input style={inputStyle} placeholder="e.g. Alice" value={hintName} onChange={e => setHintName(e.target.value)} id="hint-name"
                                        onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
                                        onBlur={e => (e.target.style.borderColor = 'var(--border-default)')} />
                                </div>
                                <div>
                                    <label style={{ ...labelStyle, fontSize: '11px' }}>Birth Year</label>
                                    <input style={inputStyle} placeholder="e.g. 1992" value={hintYear} onChange={e => setHintYear(e.target.value)} id="hint-year"
                                        onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
                                        onBlur={e => (e.target.style.borderColor = 'var(--border-default)')} />
                                </div>
                                <div className="col-span-2">
                                    <label style={{ ...labelStyle, fontSize: '11px' }}>Company / Pet / City</label>
                                    <input style={inputStyle} placeholder="e.g. Google" value={hintCompany} onChange={e => setHintCompany(e.target.value)} id="hint-company"
                                        onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
                                        onBlur={e => (e.target.style.borderColor = 'var(--border-default)')} />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <div className="flex items-start gap-2 p-3 rounded-md text-sm"
                            style={{ background: '#f8514910', border: '1px solid #f8514940', color: '#f85149' }}>
                            <AlertCircle size={15} className="shrink-0 mt-0.5" />
                            {error}
                        </div>
                    )}

                    {/* Launch button */}
                    <button
                        onClick={runAttack}
                        disabled={isRunning}
                        className="w-full py-2.5 rounded-md text-sm font-semibold flex items-center justify-center gap-2 transition-all"
                        style={{
                            background: isRunning ? 'var(--bg-elevated)' : 'var(--accent)',
                            color: isRunning ? 'var(--text-muted)' : 'white',
                            cursor: isRunning ? 'not-allowed' : 'pointer',
                            border: 'none',
                        }}
                    >
                        {isRunning
                            ? <><RefreshCw size={15} className="animate-spin" /> Running attack...</>
                            : <><Play size={15} /> Launch Attack</>
                        }
                    </button>
                </div>

                {/* Results + Terminal */}
                <div className="space-y-4">
                    {/* Results */}
                    <div className="rounded-lg p-6" style={cardStyle}>
                        <div className="flex items-center gap-2 pb-4 mb-5" style={{ borderBottom: '1px solid var(--border-default)' }}>
                            <Unlock size={16} style={{ color: 'var(--accent)' }} />
                            <h2 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Results</h2>
                        </div>

                        {result ? (
                            <div className="space-y-4 animate-fade-in">
                                {/* Status */}
                                <div className="flex items-center gap-3 p-3 rounded-md"
                                    style={{
                                        background: result.cracked ? '#3fb95012' : '#f8514912',
                                        border: `1px solid ${result.cracked ? '#3fb95030' : '#f8514930'}`,
                                    }}>
                                    <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                                        style={{ background: result.cracked ? '#3fb95020' : '#f8514920' }}>
                                        {result.cracked
                                            ? <Unlock size={16} style={{ color: '#3fb950' }} />
                                            : <Lock size={16} style={{ color: '#f85149' }} />
                                        }
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide"
                                            style={{ color: result.cracked ? '#3fb950' : '#f85149' }}>
                                            {result.cracked ? 'Password Cracked' : result.password === 'TIMEOUT' ? 'Timed Out' : 'Not Found'}
                                        </p>
                                        {result.cracked && (
                                            <p className="font-mono text-base font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                                                {result.password}
                                            </p>
                                        )}
                                    </div>
                                    {result.cracked && (
                                        <span className="ml-auto text-xs font-semibold px-2 py-1 rounded"
                                            style={{ background: `${riskColor(result.risk_severity)}15`, color: riskColor(result.risk_severity) }}>
                                            {result.risk_severity}
                                        </span>
                                    )}
                                </div>

                                {/* Metrics */}
                                <div className="grid grid-cols-2 gap-3">
                                    {[
                                        { label: 'Time Taken', value: `${result.time_taken.toFixed(3)}s` },
                                        { label: 'Attempts', value: result.attempts.toLocaleString() },
                                        ...(result.cracked ? [
                                            { label: 'Est. Crack Time', value: result.estimated_crack_time || '—' },
                                            { label: 'Predictability', value: `${result.predictability_score ?? 0}/100` },
                                        ] : []),
                                    ].map(m => (
                                        <div key={m.label} className="rounded-md p-3" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
                                            <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>{m.label}</p>
                                            <p className="font-mono text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{m.value}</p>
                                        </div>
                                    ))}
                                </div>

                                {/* Patterns */}
                                {result.cracked && result.patterns_detected?.length > 0 && (
                                    <div className="rounded-md p-3" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
                                        <p className="text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                                            Detected Patterns
                                        </p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {result.patterns_detected.map((p: string, i: number) => (
                                                <span key={i} className="text-xs px-2 py-0.5 rounded"
                                                    style={{ background: '#f8514915', color: '#f85149', border: '1px solid #f8514930' }}>
                                                    {p}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-10 gap-2"
                                style={{ color: 'var(--text-muted)' }}>
                                <Activity size={36} className="opacity-30" />
                                <p className="text-sm">Run an attack to see results.</p>
                            </div>
                        )}
                    </div>

                    {/* Terminal */}
                    <div className="rounded-lg overflow-hidden" style={{ background: '#0d1117', border: '1px solid var(--border-default)' }}>
                        <div className="flex items-center justify-between px-4 py-2.5" style={{ borderBottom: '1px solid #21262d' }}>
                            <div className="flex items-center gap-2">
                                <Terminal size={13} style={{ color: '#3fb950' }} />
                                <span className="text-xs font-mono font-medium" style={{ color: '#3fb950' }}>attack.log</span>
                            </div>
                            {isRunning && (
                                <span className="text-xs font-mono status-pulse" style={{ color: '#f85149' }}>● RUNNING</span>
                            )}
                        </div>
                        <div className="font-mono text-xs p-4 h-44 overflow-y-auto space-y-0.5">
                            {logs.length === 0 && (
                                <span style={{ color: '#4d5766' }}>Waiting for simulation to start...</span>
                            )}
                            {logs.map((log, i) => (
                                <div key={i} style={{
                                    color: log.includes('✓ CRACKED') ? '#3fb950' : log.includes('✗ END') ? '#f85149' : '#4d5766',
                                    fontWeight: log.includes('✓ CRACKED') ? '600' : 'normal',
                                }}>
                                    {log}
                                </div>
                            ))}
                            <div ref={logsBottomRef} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PasswordAttack;
