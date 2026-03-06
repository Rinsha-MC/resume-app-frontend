'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import styles from './Navbar.module.css';
import { useState, useEffect } from 'react';

const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const checkAuth = () => {
      const cookies = document.cookie.split('; ');
      const loggedIn = cookies.some(c => c.startsWith('isLoggedIn=true'));
      const roleCookie = cookies.find(c => c.startsWith('userRole='));
      const role = roleCookie ? roleCookie.split('=')[1] : null;

      setIsLoggedIn(loggedIn);
      setUserRole(role);
    };

    checkAuth();
  }, [pathname]);

  const handleLogout = () => {
    document.cookie = "isLoggedIn=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC";
    document.cookie = "userRole=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC";
    setIsLoggedIn(false);
    setUserRole(null);
    router.push('/');
  };

  const candidateLinks = [
    { name: 'Home', href: '/' },
    { name: 'Dashboard', href: '/dashboard' },
    { name: 'Jobs', href: '/jobs' },
    { name: 'Profile', href: '/profile' },
    { name: 'History', href: '/history' },
  ];

  const hrLinks = [
    { name: 'HR Dashboard', href: '/hr/dashboard' },
    { name: 'Add Job', href: '/hr/jobs' },
    { name: 'Analysis', href: '/hr/analysis' },
  ];

  const links = userRole === 'hr' ? hrLinks : candidateLinks;

  return (
    <nav className={styles.navbar}>
      <div className={`container ${styles.navContainer}`}>
        <Link href="/" className={styles.logo}>
          Resu<span>Mate</span>
        </Link>

        <ul className={styles.navLinks}>
          {isLoggedIn ? (
            links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`${styles.navLink} ${pathname === link.href ? styles.navLinkActive : ''}`}
                >
                  {link.name}
                </Link>
              </li>
            ))
          ) : (
            <li>
              <Link href="/" className={`${styles.navLink} ${pathname === '/' ? styles.navLinkActive : ''}`}>
                Home
              </Link>
            </li>
          )}
        </ul>

        <div className={styles.authButtons}>
          {!isLoggedIn ? (
            <>
              <Link href="/login" className="btn btn-outline">
                Sign In
              </Link>
              <Link href="/login?role=hr" className="btn btn-primary">
                HR Portal
              </Link>
            </>
          ) : (
            <button onClick={handleLogout} className="btn btn-outline">
              Logout
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};


export default Navbar;

