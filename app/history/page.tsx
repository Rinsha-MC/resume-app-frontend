"use client";

import { useState, useEffect } from 'react';
import styles from './history.module.css';

export default function HistoryPage() {
    const [apps, setApps] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('accessToken');
            const res = await fetch('/api/profile/applications', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) {
                setApps(data.applications || []);
            }
        } catch (err) {
            console.error('Failed to fetch history', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="container" style={{ padding: '100px' }}>Loading your application history...</div>;

    return (
        <div className={styles.historyPage}>
            <div className="container">
                <header className={styles.header}>
                    <h1>Application History</h1>
                    <p>Track your professional journey and current application statuses.</p>
                </header>

                <div className={styles.historyGrid}>
                    {apps.length === 0 ? (
                        <div className="card" style={{ padding: '60px', textAlign: 'center' }}>
                            <p>You haven't applied to any jobs yet.</p>
                            <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={() => window.location.href = '/jobs'}>
                                Browse Jobs
                            </button>
                        </div>
                    ) : (
                        apps.map((app) => (
                            <div key={app.id} className={`${styles.historyCard} card`}>
                                <div className={styles.cardHeader}>
                                    <div className={styles.info}>
                                        <h3>{app.jobTitle}</h3>
                                        <p className={styles.company}>{app.company}</p>
                                    </div>
                                    <span className={`${styles.statusBadge} ${styles[app.status.toLowerCase()]}`}>
                                        {app.status}
                                    </span>
                                </div>
                                <div className={styles.cardFooter}>
                                    <p className={styles.appliedAt}>Applied on {new Date(app.appliedAt).toLocaleDateString()}</p>
                                    <div className={styles.matchScore}>
                                        <span className={styles.scoreText}>Skill Match: {Math.round(app.matchScore)}%</span>
                                        <div className={styles.scoreBar}><div className={styles.scoreLevel} style={{ width: `${app.matchScore}%` }} /></div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
