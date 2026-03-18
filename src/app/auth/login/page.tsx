'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/store';
import { loginUser } from '@/store/authSlice';
import styles from './login.module.css';

export default function LoginPage() {
  const router   = useRouter();
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector((s) => s.auth);

  const [form, setForm]           = useState({ email: '', password: '' });
  const [showPass, setShowPass]   = useState(false);
  const [errors, setErrors]       = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.email)                             e.email    = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email))  e.email    = 'Invalid email address';
    if (!form.password)                          e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;

    const result = await dispatch(loginUser({ email: form.email, password: form.password }));
    if (loginUser.fulfilled.match(result)) {
      toast.success('Welcome back!');
      router.push('/dashboard');
    } else {
      toast.error((result.payload as string) || 'Login failed');
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.heading}>Welcome back</h1>
      <p className={styles.subheading}>Sign in to continue to your dashboard</p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {/* Email */}
        <div className={styles.field}>
          <label className={styles.label}>Email address</label>
          <div className={styles.inputWrap}>
            <input
              type="email"
              className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
              placeholder="you@example.com"
              value={form.email}
              autoComplete="email"
              onChange={(e) => { setForm(p => ({ ...p, email: e.target.value })); setErrors(p => ({ ...p, email: '' })); }}
            />
          </div>
          {errors.email && <span className={styles.errorMsg}>{errors.email}</span>}
        </div>

        {/* Password */}
        <div className={styles.field}>
          <label className={styles.label}>Password</label>
          <div className={styles.inputWrap}>
            <input
              type={showPass ? 'text' : 'password'}
              className={`${styles.input} ${styles.inputWithIcon} ${errors.password ? styles.inputError : ''}`}
              placeholder="••••••••"
              value={form.password}
              autoComplete="current-password"
              onChange={(e) => { setForm(p => ({ ...p, password: e.target.value })); setErrors(p => ({ ...p, password: '' })); }}
            />
            <button type="button" className={styles.eyeBtn} onClick={() => setShowPass(v => !v)}>
              {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {errors.password && <span className={styles.errorMsg}>{errors.password}</span>}
        </div>

        <button type="submit" className={styles.submitBtn} disabled={isLoading}>
          {isLoading ? <div className={styles.spinner} /> : <LogIn size={15} />}
          {isLoading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className={styles.footer}>
        Don&apos;t have an account?{' '}
        <Link href="/auth/register" className={styles.link}>Create one</Link>
      </p>
    </div>
  );
}
