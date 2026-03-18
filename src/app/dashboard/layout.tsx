'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { LayoutDashboard, CheckSquare, LogOut, Menu, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/store';
import { initializeAuth, logoutUser } from '@/store/authSlice';
import styles from './dashboard.module.css';

const NAV = [
  { label: 'Dashboard', href: '/dashboard',       icon: LayoutDashboard },
  { label: 'All Tasks',  href: '/dashboard/tasks', icon: CheckSquare },
];

function SidebarContent({ onNav }: { onNav?: () => void }) {
  const pathname  = usePathname();
  const dispatch  = useAppDispatch();
  const router    = useRouter();
  const { user }  = useAppSelector((s) => s.auth);

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const handleLogout = async () => {
    await dispatch(logoutUser());
    toast.success('Signed out successfully');
    router.push('/auth/login');
  };

  return (
    <>
      <div className={styles.logo}>
        <div className={styles.logoIcon}>
          <svg width="14" height="14" viewBox="0 0 18 18" fill="none">
            <path d="M3 5h12M3 9h8M3 13h10" stroke="white" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <span className={styles.logoText}>TaskFlow</span>
      </div>

      <nav className={styles.nav}>
        <span className={styles.navSection}>Menu</span>
        {NAV.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={onNav}
            className={`${styles.navItem} ${pathname === href ? styles.navItemActive : ''}`}
          >
            <Icon size={16} className={styles.navIcon} />
            {label}
          </Link>
        ))}
      </nav>

      <div className={styles.userCard}>
        <div className={styles.userInner}>
          <div className={styles.avatar}>{initials}</div>
          <div className={styles.userInfo}>
            <p className={styles.userName}>{user?.name}</p>
            <p className={styles.userEmail}>{user?.email}</p>
          </div>
          <button className={styles.logoutBtn} onClick={handleLogout} title="Sign out">
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter();
  const dispatch = useAppDispatch();
  const { isAuthenticated, isInitialized } = useAppSelector((s) => s.auth);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => { dispatch(initializeAuth()); }, [dispatch]);

  useEffect(() => {
    if (isInitialized && !isAuthenticated) router.replace('/auth/login');
  }, [isAuthenticated, isInitialized, router]);

  if (!isInitialized || !isAuthenticated) {
    return (
      <div className={styles.guard}>
        <div className={styles.spinner} />
      </div>
    );
  }

  return (
    <div className={styles.root}>
      {/* Desktop sidebar */}
      <aside className={styles.sidebar}>
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <div className={`${styles.overlay} ${drawerOpen ? styles.overlayOpen : ''}`}>
        <div className={styles.overlayBg} onClick={() => setDrawerOpen(false)} />
        <aside className={styles.drawerSidebar}>
          <SidebarContent onNav={() => setDrawerOpen(false)} />
        </aside>
      </div>

      {/* Main */}
      <div className={styles.main}>
        {/* Mobile topbar */}
        <header className={styles.topbar}>
          <button className={styles.hamburger} onClick={() => setDrawerOpen(true)}>
            <Menu size={20} />
          </button>
          <span className={styles.topbarLogo}>TaskFlow</span>
          <div style={{ width: 32 }} />
        </header>

        <main className={styles.content}>
          {children}
        </main>
      </div>
    </div>
  );
}
