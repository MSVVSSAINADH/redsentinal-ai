import React, { useState } from 'react';
import { FileText, CheckCircle, AlertTriangle, Download, Shield } from 'lucide-react';
import axios from 'axios';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

const cardStyle = { background: 'var(--bg-surface)', border: '1px solid var(--border-default)' };

const riskColors: Record<string, { bg: string; text: string; border: string }> = {
    High: { bg: '#f8514912', text: '#f85149', border: '#f8514940' },
    Medium: { bg: '#d2992212', text: '#d29922', border: '#d2992240' },
    Low: { bg: '#3fb95012', text: '#3fb950', border: '#3fb95040' },
};

const Report = () => {
    const [report, setReport] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const reportRef = React.useRef<HTMLDivElement>(null);

    const generateReport = async () => {
        setLoading(true);
        try {
            const statsRes = await axios.get('http://localhost:8000/api/stats/');
            const stats = statsRes.data;
            const res = await axios.post('http://localhost:8000/api/awareness/generate', {
                user_name: 'Lab User (Session)',
                simulations_run: stats.simulations_run,
                phishing_clicks: stats.phishing_campaigns,
                weak_passwords_count: stats.weak_passwords,
            });
            setReport(res.data);
        } catch {
            /* ignore */
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadPDF = async () => {
        if (!reportRef.current) return;
        try {
            const imgData = await toPng(reportRef.current, {
                cacheBust: true, pixelRatio: 2,
                backgroundColor: '#161b22',
            });
            const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [reportRef.current.offsetWidth * 2, reportRef.current.offsetHeight * 2] });
            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, (imgProps.height * pdfWidth) / imgProps.width);
            pdf.save(`security_report_${Date.now()}.pdf`);
        } catch (e) {
            console.error(e);
        }
    };

    const scorePct = report?.security_score ?? 0;
    const scoreColor = scorePct >= 80 ? '#3fb950' : scorePct >= 50 ? '#d29922' : '#f85149';
    const circumference = 2 * Math.PI * 36;
    const dashOffset = circumference * (1 - scorePct / 100);

    return (
        <div className="space-y-6 max-w-3xl">
            <div>
                <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>Awareness Report</h1>
                <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    Personalized security feedback based on your session activity.
                </p>
            </div>

            {!report ? (
                <div className="rounded-lg p-12 text-center" style={cardStyle}>
                    <div className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-5"
                        style={{ background: '#4f6ef715', border: '1px solid #4f6ef730' }}>
                        <FileText size={28} style={{ color: '#4f6ef7' }} />
                    </div>
                    <h2 className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                        Generate Security Profile
                    </h2>
                    <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
                        Run some simulations first, then generate your personalized awareness report.
                    </p>
                    <button
                        onClick={generateReport}
                        disabled={loading}
                        className="px-6 py-2.5 rounded-md text-sm font-semibold"
                        style={{ background: 'var(--accent)', color: 'white', border: 'none', cursor: 'pointer', opacity: loading ? 0.7 : 1 }}>
                        {loading ? 'Generating...' : 'Generate Report'}
                    </button>
                </div>
            ) : (
                <div ref={reportRef} className="space-y-5 animate-fade-in">
                    {/* Header card */}
                    <div className="rounded-lg p-6 flex items-center justify-between" style={cardStyle}>
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm"
                                style={{ background: '#4f6ef720', color: '#4f6ef7', border: '1px solid #4f6ef740' }}>
                                {report.user_name?.charAt(0) ?? 'U'}
                            </div>
                            <div>
                                <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{report.user_name}</p>
                                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                                    Generated {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                                </p>
                            </div>
                        </div>

                        {/* Score ring */}
                        <div className="flex items-center gap-4">
                            <div className="relative w-20 h-20">
                                <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
                                    <circle cx="40" cy="40" r="36" fill="none" stroke="var(--bg-elevated)" strokeWidth="6" />
                                    <circle cx="40" cy="40" r="36" fill="none"
                                        stroke={scoreColor} strokeWidth="6"
                                        strokeDasharray={circumference}
                                        strokeDashoffset={dashOffset}
                                        strokeLinecap="round"
                                        style={{ transition: 'stroke-dashoffset 0.8s ease' }}
                                    />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-lg font-bold" style={{ color: scoreColor }}>{scorePct}</span>
                                    <span className="text-xs" style={{ color: 'var(--text-muted)', fontSize: '9px' }}>/100</span>
                                </div>
                            </div>
                            <div>
                                <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Security Score</p>
                                <span className="text-xs px-2 py-0.5 rounded font-semibold"
                                    style={{ background: `${scoreColor}15`, color: scoreColor, border: `1px solid ${scoreColor}30` }}>
                                    {report.training_status}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Recommendations */}
                    <div className="rounded-lg overflow-hidden" style={cardStyle}>
                        <div className="px-5 py-3.5" style={{ borderBottom: '1px solid var(--border-default)' }}>
                            <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Recommendations</h3>
                        </div>
                        <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                            {report.recommendations.map((rec: any, i: number) => {
                                const colors = riskColors[rec.risk] || riskColors.Low;
                                return (
                                    <div key={i} className="flex items-start gap-4 p-5">
                                        <div className="p-2 rounded-md shrink-0 mt-0.5"
                                            style={{ background: colors.bg, border: `1px solid ${colors.border}` }}>
                                            {rec.risk === 'Low'
                                                ? <CheckCircle size={16} style={{ color: colors.text }} />
                                                : <AlertTriangle size={16} style={{ color: colors.text }} />
                                            }
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h4 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{rec.topic}</h4>
                                                <span className="text-xs px-2 py-0.5 rounded font-medium"
                                                    style={{ background: colors.bg, color: colors.text, border: `1px solid ${colors.border}` }}>
                                                    {rec.risk} Risk
                                                </span>
                                            </div>
                                            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{rec.advice}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Best practices */}
                    <div className="rounded-lg p-5" style={cardStyle}>
                        <div className="flex items-center gap-2 mb-4">
                            <Shield size={15} style={{ color: '#3fb950' }} />
                            <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>General Best Practices</h3>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {[
                                'Use a password manager (Bitwarden, 1Password)',
                                'Enable MFA on all critical accounts',
                                'Verify unexpected requests through a second channel',
                                'Never share OTPs or passwords over chat/email',
                            ].map(tip => (
                                <div key={tip} className="flex items-start gap-2 text-sm p-3 rounded-md"
                                    style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
                                    <span className="mt-1.5 w-1 h-1 rounded-full shrink-0" style={{ background: '#3fb950' }} />
                                    <span style={{ color: 'var(--text-secondary)' }}>{tip}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between">
                        <button onClick={generateReport}
                            className="text-xs px-3 py-1.5 rounded font-medium"
                            style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-default)', cursor: 'pointer' }}>
                            Refresh Report
                        </button>
                        <button onClick={handleDownloadPDF}
                            className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-md"
                            style={{ background: 'var(--accent)', color: 'white', border: 'none', cursor: 'pointer' }}>
                            <Download size={14} /> Export PDF
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Report;
