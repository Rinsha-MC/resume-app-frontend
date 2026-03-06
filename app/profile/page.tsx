"use client";

import { useState, useEffect } from 'react';
import styles from './profile.module.css';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState<any>({
        name: 'John Doe',
        email: 'john@example.com',
        headline: 'Full Stack Developer',
        about: '',
        skills: [],
        experience: [],
        education: []
    });
    const [newSkill, setNewSkill] = useState('');
    const router = useRouter();

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('accessToken');
            const res = await fetch('/api/profile/get', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok && data.profile) {
                setProfile(data.profile);
            }
        } catch (err) {
            console.error('Failed to fetch profile', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('accessToken');
            const res = await fetch('/api/profile/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(profile)
            });
            if (res.ok) {
                setIsEditing(false);
                alert('Profile saved!');
            }
        } catch (err) {
            alert('Failed to save profile');
        } finally {
            setLoading(false);
        }
    };

    const addSkill = (e: React.FormEvent) => {
        e.preventDefault();
        if (newSkill.trim() && !profile.skills.includes(newSkill.trim())) {
            setProfile({ ...profile, skills: [...profile.skills, newSkill.trim()] });
            setNewSkill('');
        }
    };

    const removeSkill = (skill: string) => {
        setProfile({ ...profile, skills: profile.skills.filter((s: string) => s !== skill) });
    };

    if (loading && !profile.name) return <div className="container" style={{ padding: '100px' }}>Loading profile...</div>;

    return (
        <div className={styles.profilePage}>
            <div className="container">
                <div className={styles.profileLayout}>
                    <main className={styles.mainProfile}>
                        <div className={`${styles.profileHero} card`}>
                            <div className={styles.banner} />
                            <div className={styles.avatarSection}>
                                <div className={styles.avatarPlaceholder} />
                                {isEditing ? (
                                    <div className={styles.editActions}>
                                        <button className="btn btn-primary btn-sm" onClick={handleSave}>Save Changes</button>
                                        <button className="btn btn-outline btn-sm" onClick={() => setIsEditing(false)}>Cancel</button>
                                    </div>
                                ) : (
                                    <button className="btn btn-outline btn-sm" onClick={() => setIsEditing(true)}>Edit Profile</button>
                                )}
                            </div>

                            <div className={styles.profileInfo}>
                                {isEditing ? (
                                    <div className={styles.editForm}>
                                        <div className="input-group">
                                            <label>Name</label>
                                            <input
                                                className="input-field"
                                                value={profile.name}
                                                onChange={e => setProfile({ ...profile, name: e.target.value })}
                                            />
                                        </div>
                                        <div className="input-group">
                                            <label>Headline</label>
                                            <input
                                                className="input-field"
                                                value={profile.headline}
                                                onChange={e => setProfile({ ...profile, headline: e.target.value })}
                                                placeholder="e.g. Senior Software Engineer"
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <h1>{profile.name}</h1>
                                        <p className={styles.headline}>{profile.headline || 'Add a headline'}</p>
                                        <p className={styles.location}>{profile.location || 'Location not set'} • <span className={styles.contactInfo}>{profile.email}</span></p>
                                        <div className={styles.heroActions}>
                                            <button className="btn btn-primary">Open to</button>
                                            <button className="btn btn-outline">Add section</button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className={`${styles.profileSection} card`}>
                            <h2>About</h2>
                            {isEditing ? (
                                <textarea
                                    className="input-field"
                                    style={{ minHeight: '120px' }}
                                    value={profile.about}
                                    onChange={e => setProfile({ ...profile, about: e.target.value })}
                                    placeholder="Tell us about yourself..."
                                />
                            ) : (
                                <p>{profile.about || 'Tell the world about your professional background.'}</p>
                            )}
                        </div>

                        <div className={`${styles.profileSection} card`}>
                            <h2>Skills</h2>
                            <div className={styles.skillCloud}>
                                {profile.skills.map((skill: string) => (
                                    <span key={skill} className={styles.skillTag}>
                                        {skill}
                                        {isEditing && <button onClick={() => removeSkill(skill)}>&times;</button>}
                                    </span>
                                ))}
                            </div>
                            {isEditing && (
                                <form onSubmit={addSkill} className={styles.addSkillForm}>
                                    <input
                                        className="input-field"
                                        placeholder="Add a skill (e.g. React)"
                                        value={newSkill}
                                        onChange={e => setNewSkill(e.target.value)}
                                    />
                                    <button type="submit" className="btn btn-primary btn-sm">Add</button>
                                </form>
                            )}
                        </div>
                    </main>

                    <aside className={styles.sidebar}>
                        <div className="card">
                            <h3>Analytics</h3>
                            <p className={styles.sidebarMetric}><strong>42</strong> profile viewers</p>
                            <p className={styles.sidebarMetric}><strong>12</strong> search appearances</p>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}
