"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './hr-dashboard.module.css';

export default function HRDashboard() {
    const [apps, setApps] = useState<any[]>([]);
    const [stats, setStats] = useState({ activeJobs: 0, totalApps: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('accessToken');
            const res = await fetch('http://127.0.0.1:8000/api/applications/', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();

            // Also fetch stats
            const statsRes = await fetch('http://127.0.0.1:8000/api/hr-analytics/', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const statsData = await statsRes.json();

            if (res.ok) {
                // Map Django fields to frontend view
                const mappedApps = (data || []).map((a: any) => ({
                    id: a.id,
                    userName: a.seeker_name || 'Anonymous',
                    userId: String(a.seeker),
                    jobTitle: a.job_title,
                    matchScore: a.match_score,
                    status: a.status
                }));
                const sortedApps = mappedApps.sort((a: any, b: any) => b.matchScore - a.matchScore);
                setApps(sortedApps);
                setStats({
                    activeJobs: (statsData.status_pie?.length || 0) + 10, // Simulating based on seeded jobs
                    totalApps: statsData.total_apps || 0
                });
            }
        } catch (err) {
            console.error('Failed to fetch HR data', err);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id: string, newStatus: string) => {
        try {
            const token = localStorage.getItem('accessToken');
            const res = await fetch(`http://127.0.0.1:8000/api/applications/${id}/`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });

            if (res.ok) {
                setApps(apps.map(a => a.id === id ? { ...a, status: newStatus } : a));
                // Optional: show a success toast or small notification
            }
        } catch (err) {
            alert('Failed to update status');
        }
    };

    if (loading) return <div className="container animate-fade" style={{ padding: '100px', textAlign: 'center' }}>
        <div className="spinner" />
        <p>Syncing your hiring pipeline...</p>
    </div>;

    return (
        <div className={`${styles.hrDashboard} animate-fade`}>
            <header className={styles.hrHeader}>
                <div className="container">
                    <div className={styles.headerFlex}>
                        <div>
                            <h1>Talent Hub</h1>
                            <p>Review and manage applicants across your organization.</p>
                        </div>
                        <div className={styles.headerActions}>
                            <Link href="/hr/jobs" className="btn btn-primary">Post New Opening</Link>
                            <Link href="/hr/analysis" className="btn btn-outline">Talent Insight</Link>
                        </div>
                    </div>
                </div>
            </header>

            <div className="container">
                <div className={styles.statsGrid}>
                    <div className="card glass">
                        <span className={styles.statLabel}>Active Positions</span>
                        <h3 className={styles.statValue}>{stats.activeJobs}</h3>
                    </div>
                    <div className="card glass">
                        <span className={styles.statLabel}>Incoming Pipeline</span>
                        <h3 className={styles.statValue}>{stats.totalApps}</h3>
                    </div>
                    <div className="card glass">
                        <span className={styles.statLabel}>Avg. Match Score</span>
                        <h3 className={styles.statValue}>82%</h3>
                    </div>
                </div>

                <div className={`${styles.recentApplications} card glass`}>
                    <div className={styles.tableHeader}>
                        <h2>Queue Management</h2>
                        <div className="badge bg-primary">Priority Ranking Enabled</div>
                    </div>

                    {apps.length === 0 ? (
                        <div className={styles.emptyState}>
                            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🚀</div>
                            <h3>Launch Your First Search</h3>
                            <p>You haven't received any applications for your active roles yet.</p>
                        </div>
                    ) : (
                        <table className={styles.appTable}>
                            <thead>
                                <tr>
                                    <th>Potential Candidate</th>
                                    <th>Target Role</th>
                                    <th>Compatibility</th>
                                    <th>Status</th>
                                    <th>Final Decision</th>
                                </tr>
                            </thead>
                            <tbody>
                                {apps.map((app) => (
                                    <tr key={app.id} className={styles.tableRow}>
                                        <td>
                                            <div className={styles.candidateCell}>
                                                <div className={styles.avatar}>
                                                    {app.userName[0].toUpperCase()}
                                                </div>
                                                <div className={styles.candidateData}>
                                                    <span className={styles.name}>{app.userName}</span>
                                                    <span className={styles.id}>ID: {app.userId.substring(0, 6)}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td><span className={styles.roleName}>{app.jobTitle}</span></td>
                                        <td>
                                            <div className={styles.scoreContainer}>
                                                <span className={styles.scoreText}>{Math.round(app.matchScore)}%</span>
                                                <div className={styles.scoreBar}>
                                                    <div className={styles.scoreFill} style={{ width: `${app.matchScore}%` }} />
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`badge ${app.status === 'Shortlisted' ? 'bg-success' : app.status === 'Rejected' ? 'bg-danger' : 'bg-warning'}`}>
                                                {app.status}
                                            </span>
                                        </td>
                                        <td className={styles.actionCell}>
                                            <div className={styles.actionBtns}>
                                                <button
                                                    className={`${styles.actionBtn} ${styles.approve}`}
                                                    onClick={() => updateStatus(app.id, 'Shortlisted')}
                                                    disabled={app.status === 'Shortlisted'}
                                                >
                                                    ✓
                                                </button>
                                                <button
                                                    className={`${styles.actionBtn} ${styles.reject}`}
                                                    onClick={() => updateStatus(app.id, 'Rejected')}
                                                    disabled={app.status === 'Rejected'}
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
