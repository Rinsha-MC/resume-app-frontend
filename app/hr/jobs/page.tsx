"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './hr-jobs.module.css';

export default function HRJobAddPage() {
    const [loading, setLoading] = useState(false);
    const [jobData, setJobData] = useState({
        title: '',
        company: '',
        location: '',
        type: 'Full-time',
        description: '',
        skills: '',
        salary: ''
    });
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const token = localStorage.getItem('accessToken');

            // First ensure company exists (Mocking for now to avoid error, but in real case HR would fill profile)
            await fetch('http://127.0.0.1:8000/api/company/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ name: jobData.company || 'My Company', industry: 'Tech' })
            });

            const res = await fetch('http://127.0.0.1:8000/api/jobs/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title: jobData.title,
                    description: jobData.description,
                    required_skill_names: jobData.skills.split(',').map(s => s.trim())
                })
            });

            if (res.ok) {
                alert('Job published successfully!');
                router.push('/hr/dashboard');
            } else {
                const data = await res.json();
                alert(JSON.stringify(data) || 'Failed to publish job');
            }
        } catch (err) {
            alert('Error publishing job');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.jobAddPage}>
            <div className="container animate-fade">
                <div className={styles.formContainer}>
                    <header className={styles.headerSection}>
                        <h1>Publish New Opportunity</h1>
                        <p>High-quality job descriptions attract up to 3x more qualified candidates.</p>
                    </header>

                    <form className={styles.formLayout} onSubmit={handleSubmit}>
                        <div className={`${styles.mainForm} card glass`}>
                            <div className={styles.inputGroup}>
                                <label>Job Title</label>
                                <input
                                    type="text" className={styles.inputField}
                                    placeholder="e.g. Senior Frontend Architect" required
                                    value={jobData.title}
                                    onChange={e => setJobData({ ...jobData, title: e.target.value })}
                                />
                                <span className={styles.helperText}>Be specific. Titles like "Software Engineer" are too broad.</span>
                            </div>

                            <div className={styles.inputGroup}>
                                <label>Detailed Description</label>
                                <textarea
                                    className={styles.inputField} rows={12}
                                    placeholder="Outline role responsibilities, team culture, and expectations..."
                                    required
                                    value={jobData.description}
                                    onChange={e => setJobData({ ...jobData, description: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className={styles.sidePanel}>
                            <div className="card glass">
                                <h3>Listing Metadata</h3>
                                <div className={styles.inputGroup} style={{ marginTop: '20px' }}>
                                    <label>Organization</label>
                                    <input
                                        type="text" className={styles.inputField}
                                        placeholder="Company Name" required
                                        value={jobData.company}
                                        onChange={e => setJobData({ ...jobData, company: e.target.value })}
                                    />
                                </div>
                                <div className={styles.inputGroup}>
                                    <label>Work Location</label>
                                    <input
                                        type="text" className={styles.inputField}
                                        placeholder="e.g. Remote / New York" required
                                        value={jobData.location}
                                        onChange={e => setJobData({ ...jobData, location: e.target.value })}
                                    />
                                </div>
                                <div className={styles.inputGroup}>
                                    <label>Required Skills (Tags)</label>
                                    <input
                                        type="text" className={styles.inputField}
                                        placeholder="React, Node, AI..." required
                                        value={jobData.skills}
                                        onChange={e => setJobData({ ...jobData, skills: e.target.value })}
                                    />
                                    <span className={styles.helperText}>Comma-separated values for AI matching.</span>
                                </div>
                            </div>

                            <div className="card glass">
                                <h3>Publication</h3>
                                <p className={styles.helperText}>Your post will be immediately visible to matching candidates.</p>
                                <button
                                    type="submit"
                                    className="btn btn-primary btn-full shine"
                                    style={{ marginTop: '16px' }}
                                    disabled={loading}
                                >
                                    {loading ? 'Publishing...' : 'Launch Job Post 🚀'}
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-outline btn-full"
                                    style={{ marginTop: '12px' }}
                                    onClick={() => router.back()}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
