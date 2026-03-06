"use client";

import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import styles from './hr-analysis.module.css';

export default function HRAnalysisPage() {
    const [stats, setStats] = useState<any>({
        statusData: [],
        skillData: [],
        totalApplicants: 0,
        shortlistedCount: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalysisData();
    }, []);

    const fetchAnalysisData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('accessToken');
            const res = await fetch('http://127.0.0.1:8000/api/hr-analytics/', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();

            if (res.ok) {
                // Map Django pie chart data
                const statusData = (data.status_pie || []).map((item: any) => ({
                    name: item.status,
                    value: item.count
                }));

                // Map Django skill bar chart data
                const skillData = (data.common_skills_bar || []).map((item: any) => ({
                    name: item.skills__name || 'Unknown',
                    count: item.count
                }));

                setStats({
                    statusData,
                    skillData,
                    totalApplicants: data.total_apps || 0,
                    shortlistedCount: (data.status_pie || []).find((s: any) => s.status === 'Shortlisted')?.count || 0
                });
            }
        } catch (err) {
            console.error('Failed to fetch analysis', err);
        } finally {
            setLoading(false);
        }
    };

    const COLORS = ['#6366f1', '#10b981', '#ef4444', '#f59e0b'];

    if (loading) return (
        <div className="container animate-fade" style={{ padding: '100px', textAlign: 'center' }}>
            <div className="spinner"></div>
            <p>Gathering recruitment intelligence...</p>
        </div>
    );

    return (
        <div className={styles.analysisPage}>
            <div className="container animate-fade">
                <header className={styles.header}>
                    <h1 className={styles.title}>Talent Intelligence Dashboard</h1>
                    <p className={styles.subtitle}>Actionable insights and trends from your current recruitment cycles.</p>
                </header>

                <div className={styles.chartsGrid}>
                    <div className={`${styles.chartCard} card glass`}>
                        <h3><span>📊</span> Pipeline Distribution</h3>
                        <div style={{ width: '100%', height: 350 }}>
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie
                                        data={stats.statusData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={70}
                                        outerRadius={95}
                                        paddingAngle={8}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {stats.statusData.map((entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 20px rgba(0,0,0,0.1)' }}
                                    />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <p className={styles.chartLegend}>Application breakdown by current hiring phase.</p>
                    </div>

                    <div className={`${styles.chartCard} card glass`}>
                        <h3><span>🎯</span> Top Talent Expertise</h3>
                        <div style={{ width: '100%', height: 350 }}>
                            <ResponsiveContainer>
                                <BarChart data={stats.skillData} layout="vertical" margin={{ left: 20 }}>
                                    <XAxis type="number" hide />
                                    <YAxis
                                        dataKey="name"
                                        type="category"
                                        tick={{ fill: 'var(--text-muted)', fontSize: 13, fontWeight: 600 }}
                                        width={100}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <Tooltip
                                        cursor={{ fill: 'var(--accent)', opacity: 0.5 }}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 20px rgba(0,0,0,0.1)' }}
                                    />
                                    <Bar dataKey="count" fill="var(--primary)" radius={[0, 10, 10, 0]} barSize={24} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <p className={styles.chartLegend}>Most prevalent skills discovered in your applicant pool.</p>
                    </div>
                </div>

                <div className={`${styles.funnelSection} card glass`}>
                    <h2>Recruitment Conversion Funnel</h2>
                    <div className={styles.funnelStats}>
                        <div className={styles.funnelItem}>
                            <span className={styles.funnelValue}>{stats.totalApplicants}</span>
                            <span className={styles.funnelLabel}>Total Applications</span>
                        </div>
                        <div className={styles.funnelArrow}>→</div>
                        <div className={styles.funnelItem}>
                            <span className={styles.funnelValue}>{stats.shortlistedCount}</span>
                            <span className={styles.funnelLabel}>Qualified Candidates</span>
                        </div>
                        <div className={styles.funnelArrow}>→</div>
                        <div className={styles.funnelItem}>
                            <span className={styles.funnelValue}>{Math.round((stats.shortlistedCount / (stats.totalApplicants || 1)) * 100)}%</span>
                            <span className={styles.funnelLabel}>Shortlist Rate</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
