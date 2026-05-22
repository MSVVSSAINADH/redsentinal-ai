import { useState, useEffect, useRef } from 'react';
import { MessageCircle, Shield, AlertTriangle, RefreshCw, ChevronDown } from 'lucide-react';
import axios from 'axios';

const cardStyle = { background: 'var(--bg-surface)', border: '1px solid var(--border-default)' };

const scenarios = [
    { value: 'it_support', label: 'IT Support Scam', desc: 'Impersonation of internal IT staff' },
    { value: 'prize', label: 'Prize / Lottery Scam', desc: 'Fabricated raffle or giveaway' },
    { value: 'ceo_fraud', label: 'CEO / Executive Fraud', desc: 'Authority-based urgent request' },
];

const avatarLabel: Record<string, string> = {
    it_support: 'IT',
    prize: 'PR',
    ceo_fraud: 'CEO',
};

const ChatPhishing = () => {
    const [scenario, setScenario] = useState('it_support');
    const [messages, setMessages] = useState<any[]>([]);
    const [script, setScript] = useState<any[]>([]);
    const [completed, setCompleted] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [typing, setTyping] = useState(false);
    const [started, setStarted] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, typing]);

    const startSimulation = async () => {
        setMessages([]); setCompleted(false); setCurrentStep(0); setStarted(true);
        try {
            const res = await axios.post('http://localhost:8000/api/social/chat/generate', { scenario });
            setScript(res.data.script);
            processStep(res.data.script, 0);
        } catch {
            /* ignore */
        }
    };

    const processStep = (cs: any[], idx: number) => {
        if (idx >= cs.length) return;
        const step = cs[idx];
        if (step.sender === 'bot') {
            setTyping(true);
            setTimeout(() => {
                setTyping(false);
                setMessages(prev => [...prev, { ...step, id: Date.now() }]);
                if (step.end) {
                    setCompleted(true);
                } else if (idx + 1 < cs.length) {
                    const next = cs[idx + 1];
                    if (next.sender === 'bot') processStep(cs, idx + 1);
                    else setCurrentStep(idx + 1);
                }
            }, step.delay || 1200);
        }
    };

    const handleOption = (opt: any) => {
        setMessages(prev => [...prev, { sender: 'user', text: opt.label, id: Date.now() }]);
        const nextIdx = script.findIndex(s => s.id === opt.next);
        if (nextIdx !== -1) processStep(script, nextIdx);
    };

    const wasPhished = messages[messages.length - 1]?.success;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>Chat Phishing Simulator</h1>
                <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    Interactive scripted conversations — can you detect the manipulation?
                </p>
            </div>

            <div className="flex gap-5 h-[calc(100vh-260px)] min-h-[520px]">
                {/* Config sidebar */}
                <div className="w-56 shrink-0 rounded-lg p-5 flex flex-col gap-5" style={cardStyle}>
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-widest mb-3"
                            style={{ color: 'var(--text-muted)', letterSpacing: '0.1em', fontSize: '10px' }}>
                            Scenario
                        </p>
                        <div className="space-y-1.5">
                            {scenarios.map(s => (
                                <button
                                    key={s.value}
                                    onClick={() => setScenario(s.value)}
                                    className="w-full text-left p-3 rounded-md transition-colors"
                                    style={{
                                        background: scenario === s.value ? '#4f6ef715' : 'transparent',
                                        border: scenario === s.value ? '1px solid #4f6ef740' : '1px solid transparent',
                                        cursor: 'pointer',
                                    }}>
                                    <p className="text-xs font-semibold" style={{ color: scenario === s.value ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                                        {s.label}
                                    </p>
                                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)', fontSize: '10px' }}>
                                        {s.desc}
                                    </p>
                                </button>
                            ))}
                        </div>
                    </div>

                    <button onClick={startSimulation}
                        className="w-full mt-auto py-2 rounded-md text-sm font-medium flex items-center justify-center gap-2"
                        style={{ background: 'var(--accent)', color: 'white', border: 'none', cursor: 'pointer' }}>
                        <RefreshCw size={14} /> {started ? 'Restart' : 'Start Simulation'}
                    </button>

                    {/* Tips */}
                    <div className="p-3 rounded-md" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
                        <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>⚠ Red Flags</p>
                        <ul className="space-y-1">
                            {['Urgency pressure', 'Requests for codes/OTPs', 'Unverifiable callers', 'Too-good prizes'].map(t => (
                                <li key={t} className="text-xs" style={{ color: 'var(--text-muted)' }}>· {t}</li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Chat window */}
                <div className="flex-1 rounded-lg overflow-hidden flex flex-col" style={{ background: '#0d1117', border: '1px solid var(--border-default)' }}>
                    {/* Chat header */}
                    <div className="flex items-center gap-3 px-5 py-3.5" style={{ borderBottom: '1px solid #21262d', background: '#161b22' }}>
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                            style={{ background: '#4f6ef720', color: '#4f6ef7', border: '1px solid #4f6ef740' }}>
                            {avatarLabel[scenario]}
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                                {scenario === 'it_support' ? 'IT Support (Verified ✓)' : scenario === 'prize' ? 'Prize Notification Centre' : 'CEO – John Doe'}
                            </p>
                            <p className="text-xs flex items-center gap-1.5 mt-0.5" style={{ color: '#3fb950' }}>
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 status-pulse" /> Online
                            </p>
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded font-medium"
                            style={{ background: '#f8514910', color: '#f85149', border: '1px solid #f8514930', fontSize: '10px' }}>
                            SIMULATION
                        </span>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
                        {!started && (
                            <div className="flex flex-col items-center justify-center h-full gap-3" style={{ color: 'var(--text-muted)' }}>
                                <MessageCircle size={36} className="opacity-25" />
                                <p className="text-sm">Select a scenario and click Start Simulation.</p>
                            </div>
                        )}

                        {messages.map((msg, i) => (
                            <div key={msg.id || i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                                {msg.sender !== 'user' && (
                                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold mr-2 shrink-0 self-end"
                                        style={{ background: '#4f6ef720', color: '#4f6ef7' }}>
                                        {avatarLabel[scenario]}
                                    </div>
                                )}
                                <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed`}
                                    style={{
                                        background: msg.sender === 'user' ? '#4f6ef7' : '#1c2230',
                                        color: msg.sender === 'user' ? 'white' : 'var(--text-secondary)',
                                        borderBottomRightRadius: msg.sender === 'user' ? '4px' : '16px',
                                        borderBottomLeftRadius: msg.sender === 'user' ? '16px' : '4px',
                                        border: msg.sender !== 'user' ? '1px solid var(--border-default)' : 'none',
                                    }}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}

                        {typing && (
                            <div className="flex items-end gap-2 justify-start">
                                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                                    style={{ background: '#4f6ef720', color: '#4f6ef7' }}>
                                    {avatarLabel[scenario]}
                                </div>
                                <div className="px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1"
                                    style={{ background: '#1c2230', border: '1px solid var(--border-default)' }}>
                                    {[0, 150, 300].map(d => (
                                        <span key={d} className="w-1.5 h-1.5 rounded-full"
                                            style={{ background: 'var(--text-muted)', animation: `bounce 1s ${d}ms infinite` }} />
                                    ))}
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Interaction area */}
                    <div className="px-5 py-4" style={{ borderTop: '1px solid #21262d', background: '#161b22' }}>
                        {completed ? (
                            <div className={`p-4 rounded-lg text-center`}
                                style={{
                                    background: wasPhished ? '#f8514912' : '#3fb95012',
                                    border: `1px solid ${wasPhished ? '#f8514940' : '#3fb95040'}`,
                                }}>
                                {wasPhished ? (
                                    <>
                                        <AlertTriangle size={20} className="mx-auto mb-2" style={{ color: '#f85149' }} />
                                        <p className="font-semibold text-sm" style={{ color: '#f85149' }}>You were phished!</p>
                                        <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                                            Always verify requests through official channels before sharing credentials or codes.
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <Shield size={20} className="mx-auto mb-2" style={{ color: '#3fb950' }} />
                                        <p className="font-semibold text-sm" style={{ color: '#3fb950' }}>Attack blocked!</p>
                                        <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                                            You identified the social engineering attempt. Well done.
                                        </p>
                                    </>
                                )}
                                <button onClick={startSimulation}
                                    className="mt-3 text-xs px-3 py-1.5 rounded font-medium"
                                    style={{ background: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border-default)', cursor: 'pointer' }}>
                                    Run Again
                                </button>
                            </div>
                        ) : (
                            script[currentStep]?.sender === 'user_options' ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {script[currentStep].options.map((opt: any, i: number) => (
                                        <button key={i} onClick={() => handleOption(opt)}
                                            className="p-3 rounded-lg text-left text-sm font-medium transition-colors"
                                            style={{
                                                background: 'var(--bg-elevated)',
                                                color: 'var(--text-primary)',
                                                border: '1px solid var(--border-default)',
                                                cursor: 'pointer',
                                            }}
                                            onMouseEnter={e => (e.currentTarget.style.borderColor = '#4f6ef760')}
                                            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border-default)')}>
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            ) : started ? (
                                <p className="text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                                    Waiting for message...
                                </p>
                            ) : null
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatPhishing;
