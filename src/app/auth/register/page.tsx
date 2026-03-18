'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/store';
import { registerUser } from '@/store/authSlice';
import styles from './register.module.css';

function getStrength(pw: string): { score: number; label: string } {
  let score = 0;
  if (pw.length >= 8)                    score++;
  if (/[A-Z]/.test(pw))                  score++;
  if (/[0-9]/.test(pw))                  score++;
  if (/[^A-Za-z0-9]/.test(pw))           score++;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  return { score, label: labels[score] || '' };
}

export default function RegisterPage() {
  const router   = useRouter();
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector((s) => s.auth);

  const [form, setForm]         = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors]     = useState<Record<string, string>>({});

  const strength = getStrength(form.password);

  const segmentClass = (idx: number) => {
    if (!form.password) return '';
    if (strength.score >= 4) return styles.strong;
    if (strength.score === 3) return idx <= 2 ? styles.good : '';
    if (strength.score === 2) return idx <= 1 ? styles.fair : '';
    if (strength.score === 1) return idx === 0 ? styles.weak : '';
    return '';
  };

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.name.trim())       e.name    = 'Name is required';
    else if (form.name.trim().length < 2) e.name = 'At least 2 characters';
    if (!form.email)             e.email   = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    if (!form.password)          e.password = 'Password is required';
    else if (form.password.length < 8) e.password = 'At least 8 characters';
    else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(form.password))
      e.password = 'Must have uppercase, lowercase and a number';
    if (!form.confirm)           e.confirm = 'Please confirm password';
    else if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    const result = await dispatch(registerUser({ name: form.name.trim(), email: form.email, password: form.password }));
    if (registerUser.fulfilled.match(result)) {
      toast.success('Account created! Welcome to TaskFlow.');
      router.push('/dashboard');
    } else {
      toast.error((result.payload as string) || 'Registration failed');
    }
  };

  const field = (
    key: 'name' | 'email' | 'password' | 'confirm',
    label: string,
    type: string,
    placeholder: string
  ) => (
    <div className={styles.field}>
      <label className={styles.label}>{label}</label>
      <div className={styles.inputWrap}>
        <input
          type={key === 'password' || key === 'confirm' ? (showPass ? 'text' : 'password') : type}
          className={`${styles.input} ${key === 'password' || key === 'confirm' ? styles.inputWithIcon : ''} ${errors[key] ? styles.inputError : ''}`}
          placeholder={placeholder}
          value={form[key]}
          autoComplete={key === 'email' ? 'email' : key === 'name' ? 'name' : key === 'password' ? 'new-password' : 'off'}
          onChange={(e) => { setForm(p => ({ ...p, [key]: e.target.value })); setErrors(p => ({ ...p, [key]: '' })); }}
        />
        {key === 'password' && (
          <button type="button" className={styles.eyeBtn} onClick={() => setShowPass(v => !v)}>
            {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        )}
      </div>
      {key === 'password' && form.password && (
        <>
          <div className={styles.strengthBar}>
            {[0,1,2,3].map(i => (
              <div key={i} className={`${styles.strengthSegment} ${segmentClass(i)}`} />
            ))}
          </div>
          <span className={styles.strengthLabel}>{strength.label} password</span>
        </>
      )}
      {errors[key] && <span className={styles.errorMsg}>{errors[key]}</span>}
    </div>
  );

  return (
    <div className={styles.container}>
      <h1 className={styles.heading}>Create your account</h1>
      <p className={styles.subheading}>Start managing tasks in seconds</p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {field('name',    'Full name',         'text',     'Jane Doe')}
        {field('email',   'Email address',     'email',    'you@example.com')}
        {field('password','Password',          'password', '••••••••')}
        {field('confirm', 'Confirm password',  'password', '••••••••')}

        <button type="submit" className={styles.submitBtn} disabled={isLoading}>
          {isLoading ? <div className={styles.spinner} /> : <UserPlus size={15} />}
          {isLoading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className={styles.footer}>
        Already have an account?{' '}
        <Link href="/auth/login" className={styles.link}>Sign in</Link>
      </p>
    </div>
  );
}
