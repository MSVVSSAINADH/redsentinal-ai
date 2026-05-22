import { useState } from 'react';
import { Mail, Send, ShieldCheck, User, MessageSquare, Play, X, Check, ThumbsUp, ThumbsDown, AlertTriangle, ChevronDown } from 'lucide-react';
import axios from 'axios';

const cardStyle = { background: 'var(--bg-surface)', border: '1px solid var(--border-default)' };
const inputStyle = {
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border-default)',
    color: 'var(--text-primary)',
    borderRadius: '6px',
    padding: '8px 12px',
    width: '100%',
    outline: 'none',
};
const labelStyle = {
    display: 'block',
    fontSize: '12px',
    fontWeight: '500' as const,
    color: 'var(--text-secondary)',
    marginBottom: '6px',
};

type Mode = 'training' | 'generator' | 'analyzer';

const tabs: { id: Mode; label: string; icon: React.ReactNode }[] = [
    { id: 'training', label: 'Training Mode', icon: <Play size={14} /> },
    { id: 'generator', label: 'Email Generator', icon: <Send size={14} /> },
    { id: 'analyzer', label: 'Content Analyzer', icon: <ShieldCheck size={14} /> },
];

const PhishingSim = () => {
    const [mode, setMode] = useState<Mode>('training');
    const [persona, setPersona] = useState('hr');
    const [tone, setTone] = useState('urgent');
    const [emailContent, setEmailContent] = useState<any>(null);
    const [analysis, setAnalysis] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [analyzerText, setAnalyzerText] = useState('');
    const [analyzerType, setAnalyzerType] = useState('email');
    const [customAnalysis, setCustomAnalysis] = useState<any>(null);
    const [trainingEmail, setTrainingEmail] = useState<any>(null);
    const [trainingFeedback, setTrainingFeedback] = useState<any>(null);
    const [score, setScore] = useState({ correct: 0, total: 0 });

    const generateEmail = async () => {
        setLoading(true); setAnalysis(null);
        try {
            const r = await axios.post('http://localhost:8000/api/social/generate', { persona, tone });
            setEmailContent(r.data);
        } finally { setLoading(false); }
    };

    const analyzeEmail = async () => {
        if (!emailContent) return;
        try {
            const r = await axios.post('http://localhost:8000/api/social/analyze', { content: emailContent.content });
            setAnalysis(r.data);
        } catch { /* ignore */ }
    };

    const analyzeCustomText = async () => {
        if (!analyzerText.trim()) return;
        setLoading(true); setCustomAnalysis(null);
        try {
            const endpoint = analyzerType === 'email' ? '/api/social/analyze' : '/api/social/chat/analyze';
            const body = analyzerType === 'email' ? { content: analyzerText } : { message: analyzerText };
            const r = await axios.post(`http://localhost:8000${endpoint}`, body);
            setCustomAnalysis(r.data);
        } finally { setLoading(false); }
    };

    const loadTrainingEmail = async () => {
        setLoading(true); setTrainingFeedback(null); setTrainingEmail(null);
        try {
            const r = await axios.get('http://localhost:8000/api/social/email/simulation');
            setTrainingEmail(r.data);
        } finally { setLoading(false); }
    };

    const handleDecision = (choice: 'phishing' | 'safe') => {
        if (!trainingEmail) return;
        const isPhishing = trainingEmail.type === 'phishing';
        const correct = (choice === 'phishing' && isPhishing) || (choice === 'safe' && !isPhishing);
        setScore(prev => ({ correct: prev.correct + (correct ? 1 : 0), total: prev.total + 1 }));
        setTrainingFeedback({
            correct,
            message: correct ? 'Correct identification!' : 'Incorrect — see explanation below.',
            reason: trainingEmail.reason,
        });
    };

    const riskColor = (r: string) =>
        r === 'High Risk' ? '#f85149' : r === 'Medium Risk' ? '#d29922' : '#3fb950';

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Social Engineering Simulator
                </h1>
                <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    Phishing detection training, campaign generation, and content analysis.
                </p>
            </div>

            {/* Tab bar */}
            <div className="flex border-b" style={{ borderColor: 'var(--border-default)' }}>
                {tabs.map(t => (
                    <button
                        key={t.id}
                        onClick={() => setMode(t.id)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors relative"
                        style={{
                            color: mode === t.id ? 'var(--text-primary)' : 'var(--text-muted)',
                            borderBottom: mode === t.id ? '2px solid var(--accent)' : '2px solid transparent',
                            marginBottom: '-1px',
                            background: 'none',
                            border: 'none',
                            borderBottom: mode === t.id ? '2px solid var(--accent)' : '2px solid transparent',
                            cursor: 'pointer',
                        }}
                    >
                        {t.icon} {t.label}
                    </button>
                ))}
            </div>

            {/* ── TRAINING MODE ── */}
            {mode === 'training' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-4">
                        {/* Email viewer */}
                        <div className="rounded-lg overflow-hidden" style={cardStyle}>
                            <div className="flex items-center justify-between px-5 py-3.5"
                                style={{ borderBottom: '1px solid var(--border-default)' }}>
                                <div className="flex items-center gap-2">
                                    <Mail size={15} style={{ color: 'var(--accent)' }} />
                                    <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Inbox Item</span>
                                </div>
                                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                                    Score: <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{score.correct}</span> / {score.total}
                                </span>
                            </div>
                            <div className="p-5 min-h-52">
                                {trainingEmail ? (
                                    <pre className="text-sm leading-relaxed whitespace-pre-wrap"
                                        style={{ color: 'var(--text-secondary)', fontFamily: 'inherit' }}>
                                        {trainingEmail.content}
                                    </pre>
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-44 gap-3"
                                        style={{ color: 'var(--text-muted)' }}>
                                        <ShieldCheck size={36} className="opacity-30" />
                                        <p className="text-sm">Ready to test your phishing detection skills?</p>
                                        <button
                                            onClick={loadTrainingEmail}
                                            disabled={loading}
                                            className="text-sm px-4 py-2 rounded-md font-medium transition-colors"
                                            style={{ background: 'var(--accent)', color: 'white', border: 'none', cursor: 'pointer' }}
                                        >
                                            {loading ? 'Loading...' : 'Load First Scenario'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Decision buttons */}
                        {trainingEmail && !trainingFeedback && (
                            <div className="grid grid-cols-2 gap-3">
                                <button onClick={() => handleDecision('safe')}
                                    className="py-3.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-all"
                                    style={{ background: '#3fb95012', border: '1px solid #3fb95040', color: '#3fb950', cursor: 'pointer' }}
                                    onMouseEnter={e => (e.currentTarget.style.background = '#3fb95020')}
                                    onMouseLeave={e => (e.currentTarget.style.background = '#3fb95012')}>
                                    <ThumbsUp size={16} /> Mark as Safe
                                </button>
                                <button onClick={() => handleDecision('phishing')}
                                    className="py-3.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-all"
                                    style={{ background: '#f8514912', border: '1px solid #f8514940', color: '#f85149', cursor: 'pointer' }}
                                    onMouseEnter={e => (e.currentTarget.style.background = '#f8514920')}
                                    onMouseLeave={e => (e.currentTarget.style.background = '#f8514912')}>
                                    <ThumbsDown size={16} /> Flag as Phishing
                                </button>
                            </div>
                        )}

                        {/* Feedback */}
                        {trainingFeedback && (
                            <div className="rounded-lg p-5 animate-fade-in"
                                style={{
                                    background: trainingFeedback.correct ? '#3fb95010' : '#f8514910',
                                    border: `1px solid ${trainingFeedback.correct ? '#3fb95040' : '#f8514940'}`,
                                }}>
                                <div className="flex items-center gap-2 mb-2">
                                    {trainingFeedback.correct
                                        ? <Check size={18} style={{ color: '#3fb950' }} />
                                        : <X size={18} style={{ color: '#f85149' }} />
                                    }
                                    <span className="font-semibold text-sm"
                                        style={{ color: trainingFeedback.correct ? '#3fb950' : '#f85149' }}>
                                        {trainingFeedback.message}
                                    </span>
                                </div>
                                <p className="text-sm ml-7 mb-4" style={{ color: 'var(--text-secondary)' }}>
                                    {trainingFeedback.reason}
                                </p>
                                <button onClick={loadTrainingEmail}
                                    className="ml-7 px-3 py-1.5 rounded text-xs font-medium transition-colors"
                                    style={{ background: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border-default)', cursor: 'pointer' }}>
                                    Next Email →
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Sidebar stats */}
                    <div className="space-y-4">
                        <div className="rounded-lg p-5" style={cardStyle}>
                            <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                                Training Score
                            </h3>
                            <div className="text-center mb-4">
                                <span className="text-4xl font-bold" style={{ color: 'var(--text-primary)' }}>
                                    {score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0}
                                    <span className="text-2xl font-normal" style={{ color: 'var(--text-muted)' }}>%</span>
                                </span>
                                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Accuracy</p>
                            </div>
                            <div className="w-full rounded-full h-1.5" style={{ background: 'var(--bg-elevated)' }}>
                                <div className="h-1.5 rounded-full transition-all duration-500"
                                    style={{
                                        width: `${score.total > 0 ? (score.correct / score.total) * 100 : 0}%`,
                                        background: 'var(--accent)',
                                    }} />
                            </div>
                            <p className="text-xs mt-3 text-center" style={{ color: 'var(--text-muted)' }}>
                                {score.correct} correct / {score.total} total
                            </p>
                        </div>

                        <div className="rounded-lg p-5" style={cardStyle}>
                            <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                                What to look for
                            </h3>
                            <ul className="space-y-2">
                                {[
                                    'Urgency or fear tactics',
                                    'Suspicious external links',
                                    'Unverified sender domains',
                                    '"Kindly", "verify account" phrases',
                                ].map(tip => (
                                    <li key={tip} className="flex items-start gap-2 text-xs"
                                        style={{ color: 'var(--text-secondary)' }}>
                                        <span className="mt-1.5 w-1 h-1 rounded-full shrink-0" style={{ background: '#f85149' }} />
                                        {tip}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            {/* ── GENERATOR MODE ── */}
            {mode === 'generator' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="rounded-lg p-6 space-y-5" style={cardStyle}>
                        <div className="flex items-center gap-2 pb-4" style={{ borderBottom: '1px solid var(--border-default)' }}>
                            <User size={15} style={{ color: 'var(--accent)' }} />
                            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Campaign Configuration</h2>
                        </div>
                        <div>
                            <label style={labelStyle}>Target Persona</label>
                            <div className="relative">
                                <select value={persona} onChange={e => setPersona(e.target.value)}
                                    style={{ ...inputStyle, appearance: 'none', paddingRight: '32px', cursor: 'pointer' }}>
                                    <option value="hr">HR Department</option>
                                    <option value="finance">Finance Team</option>
                                    <option value="it">IT Support</option>
                                </select>
                                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                            </div>
                        </div>
                        <div>
                            <label style={labelStyle}>Emotional Tone</label>
                            <div className="relative">
                                <select value={tone} onChange={e => setTone(e.target.value)}
                                    style={{ ...inputStyle, appearance: 'none', paddingRight: '32px', cursor: 'pointer' }}>
                                    <option value="urgent">Urgency / Fear</option>
                                    <option value="friendly">Friendly / Curiosity</option>
                                    <option value="authority">Authority / Compliance</option>
                                </select>
                                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                            </div>
                        </div>
                        <button onClick={generateEmail} disabled={loading}
                            className="w-full py-2.5 rounded-md text-sm font-semibold flex items-center justify-center gap-2"
                            style={{ background: 'var(--accent)', color: 'white', border: 'none', cursor: 'pointer', opacity: loading ? 0.7 : 1 }}>
                            <Send size={14} />
                            {loading ? 'Generating...' : 'Generate Phishing Email'}
                        </button>
                    </div>

                    <div className="rounded-lg overflow-hidden flex flex-col" style={cardStyle}>
                        <div className="flex items-center gap-2 px-5 py-3.5" style={{ borderBottom: '1px solid var(--border-default)' }}>
                            <Mail size={15} style={{ color: 'var(--accent)' }} />
                            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Email Preview</h2>
                        </div>
                        <div className="flex-1 p-5">
                            {emailContent ? (
                                <div className="space-y-4">
                                    <pre className="text-sm leading-relaxed whitespace-pre-wrap p-4 rounded-md"
                                        style={{ color: 'var(--text-secondary)', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', fontFamily: 'inherit' }}>
                                        {emailContent.content}
                                    </pre>
                                    <button onClick={analyzeEmail}
                                        className="w-full py-2 rounded-md text-sm font-medium flex items-center justify-center gap-2"
                                        style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-default)', cursor: 'pointer' }}>
                                        <ShieldCheck size={14} /> Analyze for Indicators
                                    </button>
                                    {analysis && (
                                        <div className="animate-fade-in p-4 rounded-md space-y-3"
                                            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-default)' }}>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-semibold" style={{ color: riskColor(analysis.rating) }}>
                                                    {analysis.rating}
                                                </span>
                                                <span className="text-xs px-2 py-0.5 rounded font-mono"
                                                    style={{ background: `${riskColor(analysis.rating)}15`, color: riskColor(analysis.rating) }}>
                                                    Score: {analysis.score}/100
                                                </span>
                                            </div>
                                            <ul className="space-y-1">
                                                {analysis.indicators.map((ind: string, i: number) => (
                                                    <li key={i} className="text-xs flex items-center gap-2" style={{ color: '#f85149' }}>
                                                        <span className="w-1 h-1 rounded-full bg-red-500 shrink-0" />{ind}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-40 gap-2" style={{ color: 'var(--text-muted)' }}>
                                    <MessageSquare size={32} className="opacity-25" />
                                    <p className="text-sm">Generate a campaign to preview the email.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ── ANALYZER MODE ── */}
            {mode === 'analyzer' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="rounded-lg p-6 space-y-4" style={cardStyle}>
                        <div className="flex items-center gap-2 pb-4" style={{ borderBottom: '1px solid var(--border-default)' }}>
                            <ShieldCheck size={15} style={{ color: 'var(--accent)' }} />
                            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Content Analyzer</h2>
                        </div>
                        <div>
                            <label style={labelStyle}>Content Type</label>
                            <div className="relative">
                                <select value={analyzerType} onChange={e => setAnalyzerType(e.target.value)}
                                    style={{ ...inputStyle, appearance: 'none', paddingRight: '32px', cursor: 'pointer' }}>
                                    <option value="email">Email Analysis</option>
                                    <option value="chat">Chat / Message NLP</option>
                                </select>
                                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                            </div>
                        </div>
                        <div>
                            <label style={labelStyle}>Paste Content</label>
                            <textarea
                                value={analyzerText}
                                onChange={e => setAnalyzerText(e.target.value)}
                                rows={8}
                                placeholder={analyzerType === 'email' ? 'Paste full email content here...' : 'Type or paste a chat message...'}
                                style={{ ...inputStyle, resize: 'none', fontFamily: 'inherit', lineHeight: '1.5' }}
                                onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
                                onBlur={e => (e.target.style.borderColor = 'var(--border-default)')}
                            />
                        </div>
                        <button onClick={analyzeCustomText}
                            disabled={loading || !analyzerText.trim()}
                            className="w-full py-2.5 rounded-md text-sm font-semibold flex items-center justify-center gap-2"
                            style={{
                                background: 'var(--accent)', color: 'white', border: 'none',
                                cursor: loading || !analyzerText.trim() ? 'not-allowed' : 'pointer',
                                opacity: !analyzerText.trim() ? 0.5 : 1,
                            }}>
                            <ShieldCheck size={14} />
                            {loading ? 'Scanning...' : 'Run Security Scan'}
                        </button>
                    </div>

                    <div className="rounded-lg p-6" style={cardStyle}>
                        <div className="flex items-center gap-2 pb-4 mb-5" style={{ borderBottom: '1px solid var(--border-default)' }}>
                            <AlertTriangle size={15} style={{ color: '#d29922' }} />
                            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Analysis Results</h2>
                        </div>

                        {!customAnalysis ? (
                            <div className="flex flex-col items-center justify-center h-44 gap-2" style={{ color: 'var(--text-muted)' }}>
                                <ShieldCheck size={32} className="opacity-25" />
                                <p className="text-sm">Submit content to see results.</p>
                            </div>
                        ) : analyzerType === 'email' ? (
                            <div className="space-y-4 animate-fade-in">
                                <div className="flex items-center justify-between p-3 rounded-md"
                                    style={{ background: `${riskColor(customAnalysis.rating)}12`, border: `1px solid ${riskColor(customAnalysis.rating)}30` }}>
                                    <span className="font-semibold" style={{ color: riskColor(customAnalysis.rating) }}>
                                        {customAnalysis.rating}
                                    </span>
                                    <span className="text-sm font-mono" style={{ color: 'var(--text-secondary)' }}>
                                        {customAnalysis.score}/100
                                    </span>
                                </div>
                                {customAnalysis.indicators.length > 0 && (
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                                            Threat Indicators
                                        </p>
                                        <ul className="space-y-1.5">
                                            {customAnalysis.indicators.map((ind: string, i: number) => (
                                                <li key={i} className="flex items-start gap-2 text-sm p-2 rounded"
                                                    style={{ background: '#f8514910', color: '#f85149' }}>
                                                    <AlertTriangle size={13} className="shrink-0 mt-0.5" /> {ind}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                {customAnalysis.feedback?.length > 0 && (
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                                            Mitigation Advice
                                        </p>
                                        <ul className="space-y-2">
                                            {customAnalysis.feedback.map((fb: string, i: number) => (
                                                <li key={i} className="text-xs p-3 rounded border-l-2"
                                                    style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)', borderLeftColor: 'var(--accent)' }}>
                                                    {fb}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="space-y-4 animate-fade-in">
                                <div className="p-3 rounded-md" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
                                    <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>ML Intent Classification</p>
                                    <p className="text-lg font-semibold capitalize"
                                        style={{ color: customAnalysis.intent_label === 'friendly' ? '#3fb950' : customAnalysis.intent_label === 'uncertain' ? '#d29922' : '#f85149' }}>
                                        {customAnalysis.intent_label?.replace('_', ' ')}
                                    </p>
                                </div>
                                <div>
                                    <div className="flex justify-between mb-1.5">
                                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Model Confidence</span>
                                        <span className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                                            {(customAnalysis.confidence_score * 100).toFixed(1)}%
                                        </span>
                                    </div>
                                    <div className="w-full h-1.5 rounded-full" style={{ background: 'var(--bg-elevated)' }}>
                                        <div className="h-1.5 rounded-full transition-all duration-500"
                                            style={{ width: `${Math.min(customAnalysis.confidence_score * 100, 100)}%`, background: 'var(--accent)' }} />
                                    </div>
                                </div>
                                {customAnalysis.requires_human_review ? (
                                    <div className="p-3 rounded-md text-xs"
                                        style={{ background: '#d2992210', border: '1px solid #d2992240', color: '#d29922' }}>
                                        <strong className="block mb-0.5">Low Confidence — Human Review Recommended</strong>
                                        Score below the 60% threshold. Flagged as uncertain to avoid false positives.
                                    </div>
                                ) : (
                                    <div className="p-3 rounded-md text-xs"
                                        style={{ background: '#3fb95010', border: '1px solid #3fb95040', color: '#3fb950' }}>
                                        <strong className="block mb-0.5">High-Confidence Assessment</strong>
                                        The NLP pipeline is confident in the psychological vector classification.
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

const riskColor = (r: string) =>
    r === 'High Risk' ? '#f85149' : r === 'Medium Risk' ? '#d29922' : '#3fb950';

export default PhishingSim;
