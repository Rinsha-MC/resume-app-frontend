'use client';

import { useState, Suspense } from 'react';
import styles from './login.module.css';
import { useRouter, useSearchParams } from 'next/navigation';

function LoginForm() {
    const searchParams = useSearchParams();
    const initialRole = (searchParams.get('role') as 'candidate' | 'hr') || 'candidate';

    const [isLogin, setIsLogin] = useState(true);
    const [role, setRole] = useState<'candidate' | 'hr'>(initialRole);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleGoogleLogin = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch('/api/auth/google', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    idToken: 'mock-google-token',
                    role
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Google login failed');
            }

            document.cookie = "isLoggedIn=true; path=/; max-age=86400";
            document.cookie = `userRole=${data.user.role}; path=/; max-age=86400`;
            localStorage.setItem('accessToken', data.accessToken);
            localStorage.setItem('userRole', data.user.role);

            if (data.user.role === 'hr') {
                router.push('/hr/dashboard');
            } else {
                router.push('/dashboard');
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!isLogin) {
            try {
                // Django implementation expects {username, email, password, role}
                const res = await fetch('http://127.0.0.1:8000/api/auth/register/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        username: email.split('@')[0],
                        email,
                        password,
                        name, // This will be the Company ID or Full Name
                        role: role === 'candidate' ? 'jobseeker' : 'hr'
                    }),
                });

                const data = await res.json();
                if (!res.ok) throw new Error(JSON.stringify(data) || 'Registration failed');

                alert('Registration successful! Please sign in.');
                setIsLogin(true);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        } else {
            try {
                const res = await fetch('http://127.0.0.1:8000/api/auth/login/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        username: email, // Assuming username is email in Django for simplicity OR will use email
                        password
                    }),
                });

                // If authentication fails, try using the prefix of the email (just in case they registered with it)
                if (!res.ok) {
                    const resRetry = await fetch('http://127.0.0.1:8000/api/auth/login/', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            username: email.split('@')[0],
                            password
                        }),
                    });
                    if (!resRetry.ok) {
                        const data = await res.json();
                        throw new Error(data.detail || 'Login failed');
                    }
                    const data = await resRetry.json();
                    handleSuccess(data);
                } else {
                    const data = await res.json();
                    handleSuccess(data);
                }
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }
    };

    const handleSuccess = (data: any) => {
        const userRole = data.user.role === 'hr' ? 'hr' : 'candidate';
        document.cookie = "isLoggedIn=true; path=/; max-age=86400";
        document.cookie = `userRole=${userRole}; path=/; max-age=86400`;
        localStorage.setItem('accessToken', data.access); // access is standard SimpleJWT token name
        localStorage.setItem('refreshToken', data.refresh);
        localStorage.setItem('userRole', userRole);

        if (userRole === 'hr') {
            router.push('/hr/dashboard');
        } else {
            router.push('/dashboard');
        }
    };

    return (
        <div className={styles.loginPage}>
            {/* Visual Side */}
            <div className={styles.visualSide}>
                <div className={styles.brandContent}>
                    <h1>Built for the next generation of talent.</h1>
                    <p>ResuMate connects world-class professionals with industry-leading organizations through precise skill alignment.</p>
                </div>
                <div className={styles.features}>
                    <div className={styles.featureItem}>
                        <div className={styles.featureIcon}>🎯</div>
                        <span>AI-Powered Skill Compatibility</span>
                    </div>
                    <div className={styles.featureItem}>
                        <div className={styles.featureIcon}>⚡</div>
                        <span>One-Click Priority Application</span>
                    </div>
                    <div className={styles.featureItem}>
                        <div className={styles.featureIcon}>📊</div>
                        <span>Real-time Hiring Insights</span>
                    </div>
                </div>
            </div>

            {/* Form Side */}
            <div className={styles.formSide}>
                <div className={`${styles.loginCard} animate-fade`}>
                    <div className={styles.logoArea}>
                        <h2 className={styles.title}>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
                        <p className={styles.subtitle}>
                            {isLogin
                                ? 'Enter your credentials to access your dashboard.'
                                : 'Join our network of elite professionals and employers.'}
                        </p>
                    </div>

                    <div className={styles.roleToggle}>
                        <button
                            className={`${styles.roleBtn} ${role === 'candidate' ? styles.roleActive : ''}`}
                            onClick={() => setRole('candidate')}
                        >
                            Candidate
                        </button>
                        <button
                            className={`${styles.roleBtn} ${role === 'hr' ? styles.roleActive : ''}`}
                            onClick={() => setRole('hr')}
                        >
                            Employer / HR
                        </button>
                    </div>

                    {error && <div className={styles.errorMsg}>{error}</div>}

                    <form onSubmit={handleSubmit} className={styles.form}>
                        {!isLogin && (
                            <div className={styles.inputGroup}>
                                <label>{role === 'hr' ? 'Company ID / Legal Name' : 'Full Name'}</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    placeholder={role === 'hr' ? "e.g., TechStream Global" : "e.g., Alex Johnson"}
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>
                        )}
                        <div className={styles.inputGroup}>
                            <label>Professional Email</label>
                            <input
                                type="email"
                                className="input-field"
                                placeholder="name@company.com"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div className={styles.inputGroup}>
                            <label>Password</label>
                            <input
                                type="password"
                                className="input-field"
                                placeholder="••••••••"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                        <button
                            type="submit"
                            className="btn btn-primary btn-full"
                            disabled={loading}
                        >
                            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
                        </button>
                    </form>

                    <div className={styles.divider}>
                        <span>OR</span>
                    </div>

                    <div className={styles.socialBtns}>
                        <button className={styles.googleBtn} onClick={handleGoogleLogin}>
                            <img src="https://www.google.com/favicon.ico" alt="Google" width="20" height="20" />
                            Continue with Google
                        </button>
                    </div>

                    <p className={styles.toggleText}>
                        {isLogin ? "Don't have an account?" : "Already have an account?"}
                        <button className={styles.linkButton} onClick={() => setIsLogin(!isLogin)}>
                            {isLogin ? 'Sign up' : 'Login'}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<div className="container animate-fade" style={{ padding: '100px', textAlign: 'center' }}><div className="spinner"></div><p>Preparing secure access...</p></div>}>
            <LoginForm />
        </Suspense>
    );
}
