'use client';

import { useState, useRef, useEffect } from 'react';
import styles from './dashboard.module.css';

interface ParsedData {
    name: string;
    email: string;
    skills: string[];
    summary: string;
    experience: string;
    role?: string;
}

export default function Dashboard() {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
    const [progress, setProgress] = useState(0);
    const [parsedData, setParsedData] = useState<ParsedData | null>(null);
    const [rawText, setRawText] = useState<string>('');
    const [showRawText, setShowRawText] = useState(false);
    const [isPolishing, setIsPolishing] = useState(false);
    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    // Load existing profile on mount
    useEffect(() => {
        const fetchProfile = async () => {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                setIsInitialLoading(false);
                return;
            }

            try {
                const res = await fetch('http://127.0.0.1:8000/api/profile/', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setParsedData({
                        ...data,
                        skills: data.skills.map((s: any) => s.name)
                    });
                }
            } catch (err) {
                console.error('Failed to load profile:', err);
            } finally {
                setIsInitialLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
            setUploadStatus('idle');
            setProgress(0);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) return;

        setUploadStatus('uploading');
        setProgress(30);

        try {
            const token = localStorage.getItem('accessToken');
            const formData = new FormData();
            formData.append('file', selectedFile);

            setProgress(60);
            const res = await fetch('http://127.0.0.1:8000/api/resume/upload/', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData,
            });

            if (!res.ok) throw new Error('Failed to parse resume');

            const result = await res.json();
            setProgress(100);
            setUploadStatus('success');
            setParsedData({ ...parsedData, ...result.data });
            setRawText(result.rawText);
        } catch (error) {
            console.error(error);
            setUploadStatus('error');
        }
    };

    const handlePolish = async () => {
        if (!parsedData?.summary) return;
        setIsPolishing(true);
        // Fallback or call real AI API if needed
        setTimeout(() => {
            setParsedData({ ...parsedData, summary: "✨ Polished by AI: " + parsedData.summary });
            setIsPolishing(false);
        }, 1000);
    };

    const handleDataChange = (field: keyof ParsedData, value: string | string[]) => {
        if (parsedData) {
            setParsedData({ ...parsedData, [field]: value } as ParsedData);
        }
    };

    const handleSaveProfile = async () => {
        if (!parsedData) return;
        try {
            const token = localStorage.getItem('accessToken');
            const res = await fetch('http://127.0.0.1:8000/api/profile/', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...parsedData,
                    skill_names: parsedData.skills
                }),
            });
            if (res.ok) {
                alert('Profile saved successfully!');
            }
        } catch (error) {
            alert('Failed to save profile');
        }
    };

    const handleAddSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const val = e.currentTarget.value.trim();
            if (val && !parsedData?.skills.includes(val)) {
                handleDataChange('skills', [...(parsedData?.skills || []), val]);
                e.currentTarget.value = '';
            }
        }
    };

    const handleRemoveSkill = (skill: string) => {
        handleDataChange('skills', parsedData?.skills.filter(s => s !== skill) || []);
    };

    const userRole = parsedData?.role || 'jobseeker';

    return (
        <div className={styles.dashboard}>
            <div className="container animate-fade">
                <div className={styles.dashboardHero}>
                    <h1>{userRole === 'hr' ? 'Employer Command Center' : 'Your Professional Journey'}</h1>
                    <p>{userRole === 'hr' ? 'Manage your hiring pipeline and company presence.' : 'Showcase your expertise and discover your next big move.'}</p>
                </div>

                <div className={styles.dashboardGrid}>
                    {/* Sidebar */}
                    <aside className={styles.sidebar}>
                        <div className={`${styles.profilePreview} glass card`}>
                            <div className={styles.banner} />
                            <div className={styles.avatarContainer}>
                                <div className={styles.avatarPlaceholder}>
                                    {parsedData?.name?.[0]?.toUpperCase() || 'U'}
                                </div>
                            </div>
                            <div className={styles.profileInfo}>
                                <h3>{parsedData?.name || 'Loading...'}</h3>
                                <div className="badge bg-primary" style={{ marginTop: '8px' }}>
                                    {userRole === 'hr' ? 'Hiring Manager' : 'Job Seeker'}
                                </div>
                            </div>
                            <div className={styles.stats}>
                                <div className={styles.statItem}>
                                    <span>Applications</span>
                                    <span className={styles.count}>12</span>
                                </div>
                                <div className={styles.statItem}>
                                    <span>Views</span>
                                    <span className={styles.count}>42</span>
                                </div>
                            </div>
                        </div>

                        {parsedData && (
                            <div className="card glass" style={{ marginTop: '24px' }}>
                                <h4>Expertise Cloud</h4>
                                <div className={styles.skillCloud}>
                                    {parsedData.skills.map((skill, i) => (
                                        <span key={i} className={`${styles.skillTag} badge bg-primary`}>{skill}</span>
                                    ))}
                                    {parsedData.skills.length === 0 && <p className={styles.emptyText}>Add skills to see your cloud.</p>}
                                </div>
                            </div>
                        )}
                    </aside>

                    {/* Main Content */}
                    <main className={styles.mainContent}>
                        {isInitialLoading ? (
                            <div className="card glass" style={{ textAlign: 'center', padding: '60px' }}>
                                <div className="spinner" />
                                <p>Syncing your professional data...</p>
                            </div>
                        ) : !parsedData ? (
                            <div className={`${styles.uploadSection} card glass`}>
                                <div className={styles.uploadHeader}>
                                    <h2>Initialize Your Profile</h2>
                                    <p>Start by uploading your resume for AI-powered data extraction.</p>
                                </div>

                                <div className={`${styles.uploadBox} ${selectedFile ? styles.hasFile : ''}`} onClick={!selectedFile ? triggerFileInput : undefined}>
                                    <input
                                        type="file"
                                        className={styles.fileInput}
                                        onChange={handleFileChange}
                                        ref={fileInputRef}
                                        accept=".pdf"
                                        style={{ display: 'none' }}
                                    />

                                    <div className={styles.uploadVisual}>
                                        <div className={styles.uploadIcon}>
                                            {uploadStatus === 'success' ? '✅' : '🚀'}
                                        </div>
                                        {selectedFile ? (
                                            <div className={styles.fileDetails}>
                                                <p className={styles.fileName}>{selectedFile.name}</p>
                                                <p className={styles.fileSize}>{(selectedFile.size / 1024).toFixed(1)} KB</p>
                                            </div>
                                        ) : (
                                            <div className={styles.uploadInstructions}>
                                                <p>Click to browse or drag your PDF resume</p>
                                                <span>Supports PDF files up to 5MB</span>
                                            </div>
                                        )}
                                    </div>

                                    {uploadStatus === 'uploading' && (
                                        <div className={styles.progressContainer}>
                                            <div className={styles.progressBar} style={{ width: `${progress}%` }} />
                                        </div>
                                    )}
                                </div>

                                <div className={styles.uploadActions}>
                                    {selectedFile && (
                                        <>
                                            <button
                                                className="btn btn-primary"
                                                onClick={handleUpload}
                                                disabled={uploadStatus === 'uploading'}
                                            >
                                                {uploadStatus === 'uploading' ? 'Analyzing...' : 'Parse with AI'}
                                            </button>
                                            <button
                                                className="btn btn-outline"
                                                onClick={() => {
                                                    setSelectedFile(null);
                                                    setUploadStatus('idle');
                                                }}
                                                disabled={uploadStatus === 'uploading'}
                                            >
                                                Reset
                                            </button>
                                        </>
                                    )}
                                </div>

                                <div className={styles.divider}>
                                    <span>OR</span>
                                </div>

                                <div style={{ textAlign: 'center' }}>
                                    <button
                                        className="btn btn-outline"
                                        onClick={() => setParsedData({
                                            name: '',
                                            email: '',
                                            skills: [],
                                            summary: '',
                                            experience: '',
                                            role: 'jobseeker'
                                        })}
                                    >
                                        Fill Details Manually
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className={`${styles.parsedData} card glass animate-fade`}>
                                <header className={styles.sectionHeader}>
                                    <div>
                                        <h2>{userRole === 'hr' ? 'Global Organization Profile' : 'Professional Talent Profile'}</h2>
                                        <p>Maintain your public identity and credentials on ResuMate.</p>
                                    </div>
                                    <div className={styles.headerButtons}>
                                        <button className="btn btn-outline btn-sm" onClick={() => setShowRawText(!showRawText)}>
                                            {showRawText ? 'Hide Text' : 'Extracted Text'}
                                        </button>
                                        <button className="btn btn-primary btn-sm shine" onClick={handleSaveProfile}>Save Changes</button>
                                    </div>
                                </header>

                                {showRawText && (
                                    <div className={styles.rawTextContainer}>
                                        <pre>{rawText || 'No text extracted yet.'}</pre>
                                    </div>
                                )}

                                <div className={styles.editForm}>
                                    <div className={styles.formGrid}>
                                        <div className="input-group">
                                            <label>{userRole === 'hr' ? 'Company ID' : 'Full Name'}</label>
                                            <input
                                                type="text"
                                                className="input-field"
                                                value={parsedData.name}
                                                onChange={(e) => handleDataChange('name', e.target.value)}
                                                placeholder={userRole === 'hr' ? 'COMP-8821' : 'John Doe'}
                                            />
                                        </div>
                                        <div className="input-group">
                                            <label>Email Address</label>
                                            <input
                                                type="email"
                                                className="input-field"
                                                value={parsedData.email}
                                                readOnly
                                                style={{ opacity: 0.7 }}
                                            />
                                        </div>
                                    </div>

                                    <div className="input-group">
                                        <div className={styles.labelWithAction}>
                                            <label>Summary</label>
                                            <button
                                                className={styles.polishBtn}
                                                onClick={handlePolish}
                                                disabled={isPolishing}
                                            >
                                                {isPolishing ? '✨ Thinking...' : '✨ Polish with AI'}
                                            </button>
                                        </div>
                                        <textarea
                                            className="textarea-field"
                                            value={parsedData.summary}
                                            onChange={(e) => handleDataChange('summary', e.target.value)}
                                            placeholder="Write a brief professional overview..."
                                        />
                                    </div>

                                    <div className="input-group">
                                        <label>Experience Highlights</label>
                                        <textarea
                                            className="textarea-field"
                                            value={parsedData.experience}
                                            onChange={(e) => handleDataChange('experience', e.target.value)}
                                            placeholder="Summarize your key achievements..."
                                        />
                                    </div>

                                    <div className="input-group">
                                        <label>Skills & Competencies</label>
                                        <div className={styles.skillInputWrapper}>
                                            <div className={styles.skillTagsList}>
                                                {parsedData.skills.map(skill => (
                                                    <span key={skill} className={styles.editableSkill}>
                                                        {skill}
                                                        <button onClick={() => handleRemoveSkill(skill)}>×</button>
                                                    </span>
                                                ))}
                                            </div>
                                            <input
                                                type="text"
                                                className="input-field"
                                                placeholder="Type a skill and press Enter..."
                                                onKeyDown={handleAddSkill}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className={`${styles.applicationStatus} card glass`}>
                            <h3>Latest Activity</h3>
                            <div className={styles.appList}>
                                {[1, 2].map((i) => (
                                    <div key={i} className={styles.appItem}>
                                        <div className={styles.iconBox}>🚀</div>
                                        <div className={styles.appDetails}>
                                            <h4>{i === 1 ? 'Applied to Senior Lead React' : 'Profile verified by AI'}</h4>
                                            <p>{i === 1 ? 'TechCorp • 2 days ago' : 'System • Just now'}</p>
                                        </div>
                                        <span className={`badge ${i === 1 ? 'bg-warning' : 'bg-success'}`}>
                                            {i === 1 ? 'Under Review' : 'Verified'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </main>

                    {/* Right Sidebar */}
                    <aside className={styles.sidebar}>
                        <div className="card glass">
                            <h3>Trending Opportunities</h3>
                            <div className={styles.recList}>
                                <div className={styles.recItem}>
                                    <strong>Fintech Architect</strong>
                                    <p>Standard Bank • Remote</p>
                                    <div className="badge bg-primary">MATCH 98%</div>
                                </div>
                                <div className={styles.recItem}>
                                    <strong>Cloud DevOps</strong>
                                    <p>CloudScale • Singapore</p>
                                    <div className="badge bg-primary">MATCH 92%</div>
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}
