'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/store';
import { initializeAuth } from '@/store/authSlice';
import styles from './page.module.css';

export default function HomePage() {
  const router   = useRouter();
  const dispatch = useAppDispatch();
  const { isAuthenticated, isInitialized } = useAppSelector((s) => s.auth);

  useEffect(() => {
    dispatch(initializeAuth());
  }, [dispatch]);

  useEffect(() => {
    if (!isInitialized) return;
    router.replace(isAuthenticated ? '/dashboard' : '/auth/login');
  }, [isAuthenticated, isInitialized, router]);

  return (
    <div className={styles.loading}>
      <div className={styles.spinner} />
      <p className={styles.loadingText}>Loading TaskFlow…</p>
    </div>
  );
}
