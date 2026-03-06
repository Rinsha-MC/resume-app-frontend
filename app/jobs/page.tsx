"use client";

import { useState, useEffect } from 'react';
import styles from './jobs.module.css';
import { useRouter } from 'next/navigation';

export default function JobsPage() {
    const [jobs, setJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [userProfile, setUserProfile] = useState<any>(null);
    const [appliedJobs, setAppliedJobs] = useState<string[]>([]);
    const router = useRouter();

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('accessToken');

            // Fetch Profile to calculate missing skills
            const profileRes = await fetch('http://127.0.0.1:8000/api/profile/', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (profileRes.ok) {
                const profileData = await profileRes.json();
                setUserProfile({
                    ...profileData,
                    skills: profileData.skills.map((s: any) => s.name)
                });
            }

            // Fetch Jobs
            const jobsRes = await fetch('http://127.0.0.1:8000/api/jobs/');
            const jobsData = await jobsRes.json();
            if (jobsRes.ok) {
                // Map Django fields
                const mappedJobs = (jobsData || []).map((j: any) => ({
                    id: j.id,
                    title: j.title,
                    company: j.company_name,
                    skills: j.required_skills.map((s: any) => s.name),
                    location: 'Remote', // Placeholder as not in model
                    type: 'Full-time' // Placeholder
                }));
                setJobs(mappedJobs);
            }
        } catch (err) {
            console.error('Failed to fetch data', err);
        } finally {
            setLoading(false);
        }
    };

    const handleApply = async (jobId: string) => {
        if (!userProfile) {
            alert('Please complete your profile first!');
            router.push('/dashboard');
            return;
        }

        if (!userProfile.resume) {
            alert('Please upload your resume in the Dashboard before applying for jobs!');
            router.push('/dashboard');
            return;
        }

        try {
            const token = localStorage.getItem('accessToken');
            const res = await fetch('http://127.0.0.1:8000/api/applications/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ job: jobId })
            });

            if (res.ok) {
                alert('Application submitted successfully! 🚀');
                setAppliedJobs([...appliedJobs, jobId]);
            } else {
                const data = await res.json();
                alert(JSON.stringify(data) || 'Failed to apply');
            }
        } catch (err) {
            alert('Application error');
        }
    };

    const calculateMissingSkills = (jobSkills: string[]) => {
        if (!userProfile || !userProfile.skills) return jobSkills;
        const mySkills = userProfile.skills.map((s: string) => s.toLowerCase());
        return jobSkills.filter(s => !mySkills.includes(s.toLowerCase()));
    };

    if (loading) return <div className="container animate-fade" style={{ padding: '100px', textAlign: 'center' }}>
        <div className="spinner" />
        <p>Curating the best opportunities for you...</p>
    </div>;

    return (
        <div className={`${styles.jobsPage} animate-fade`}>
            <div className="container">
                <div className={styles.heroSection}>
                    <h1>Discover Your Next Challenge</h1>
                    <p>Connect with industry leaders and innovative startups looking for your unique skills.</p>
                </div>

                <div className={styles.jobsLayout}>
                    <aside className={styles.filters}>
                        <div className="card glass">
                            <h3>My Career</h3>
                            <ul className={styles.jobNav}>
                                <li className={styles.active}>Job Market</li>
                                <li>Saved Filters</li>
                                <li onClick={() => router.push('/history')} style={{ cursor: 'pointer' }}>Applied Jobs</li>
                            </ul>
                        </div>

                        <div className="card glass" style={{ marginTop: '24px' }}>
                            <h4>Location</h4>
                            <div className={styles.filterGroup}>
                                <label><input type="checkbox" defaultChecked /> Remote</label>
                                <label><input type="checkbox" /> Hybrid</label>
                                <label><input type="checkbox" /> On-site</label>
                            </div>
                        </div>
                    </aside>

                    <main className={styles.jobList}>
                        <div className={`${styles.searchBar} card glass`}>
                            <div className={styles.searchIcon}>🔍</div>
                            <input type="text" placeholder="Search job titles, keywords, or companies..." className="input-field" />
                            <button className="btn btn-primary">Find Jobs</button>
                        </div>

                        <div className={styles.jobCards}>
                            {jobs.length === 0 ? (
                                <div className="card glass" style={{ textAlign: 'center', padding: '60px' }}>
                                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
                                    <h3>No matches found</h3>
                                    <p>Try adjusting your filters or checking back later.</p>
                                </div>
                            ) : jobs.map((job) => {
                                const missingSkills = calculateMissingSkills(job.skills || []);
                                const isApplied = appliedJobs.includes(job.id);
                                const matchPercent = job.skills.length > 0
                                    ? Math.round(((job.skills.length - missingSkills.length) / job.skills.length) * 100)
                                    : 0;

                                return (
                                    <div key={job.id} className={`${styles.jobCard} card glass`}>
                                        <div className={styles.jobHeader}>
                                            <div className={styles.companyLogo}>
                                                {job.company?.[0]?.toUpperCase() || 'T'}
                                            </div>
                                            <div className={styles.mainInfo}>
                                                <h3 className={styles.jobTitle}>{job.title}</h3>
                                                <p className={styles.companyName}>{job.company || 'TechCorp'}</p>
                                                <div className={styles.jobMeta}>
                                                    <span className={styles.location}>📍 {job.location}</span>
                                                    <span className={styles.type}>🕒 {job.type}</span>
                                                    <span className={styles.posted}>📅 2d ago</span>
                                                </div>
                                            </div>
                                            <div className={styles.matchScore}>
                                                <div className={styles.matchValue}>{matchPercent}%</div>
                                                <div className={styles.matchLabel}>Match</div>
                                            </div>
                                        </div>

                                        <div className={styles.jobBody}>
                                            {job.skills && job.skills.length > 0 && (
                                                <div className={styles.skillComparison}>
                                                    <div className={styles.skillTags}>
                                                        {job.skills.map((s: string) => {
                                                            const isMissing = missingSkills.includes(s);
                                                            return (
                                                                <span key={s} className={`${styles.skillTagSmall} ${!isMissing ? styles.matched : styles.missing}`}>
                                                                    {!isMissing ? '✓' : '○'} {s}
                                                                </span>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className={styles.jobActions}>
                                            <button
                                                className={`btn ${isApplied ? 'btn-outline' : 'btn-primary'}`}
                                                onClick={() => handleApply(job.id)}
                                                disabled={isApplied}
                                            >
                                                {isApplied ? 'Applied ✓' : 'One-Click Apply'}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}
