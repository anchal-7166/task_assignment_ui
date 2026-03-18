'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { BarChart3, Clock, PlayCircle, CheckSquare, Plus, ArrowRight } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/store';
import { fetchTasks, fetchStats } from '@/store/taskSlice';
import styles from './home.module.css';

const STAT_CARDS = [
  { key: 'total',      label: 'Total',       icon: BarChart3,   iconBg: '#f1f5f9', iconColor: '#475569' },
  { key: 'pending',    label: 'Pending',      icon: Clock,       iconBg: '#fefce8', iconColor: '#ca8a04' },
  { key: 'inProgress', label: 'In Progress',  icon: PlayCircle,  iconBg: '#eff6ff', iconColor: '#2563eb' },
  { key: 'completed',  label: 'Completed',    icon: CheckSquare, iconBg: '#f0fdf4', iconColor: '#16a34a' },
];

const STATUS_BADGE: Record<string, string> = {
  PENDING:     styles.badgePending,
  IN_PROGRESS: styles.badgeInProgress,
  COMPLETED:   styles.badgeCompleted,
};

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Pending', IN_PROGRESS: 'In Progress', COMPLETED: 'Completed',
};

const PRIORITY_BADGE: Record<string, string> = {
  LOW:    styles.badgeLow,
  MEDIUM: styles.badgeMedium,
  HIGH:   styles.badgeHigh,
};

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const { tasks, stats, isLoading } = useAppSelector((s) => s.tasks);

  useEffect(() => {
    dispatch(fetchTasks({ page: 1, limit: 6, sortBy: 'createdAt', sortOrder: 'desc' }));
    dispatch(fetchStats());
  }, [dispatch]);

  const pct = stats && stats.total > 0
    ? Math.round((stats.completed / stats.total) * 100)
    : 0;

  const firstName = user?.name?.split(' ')[0] ?? 'there';

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.greeting}>Good day, {firstName}</h1>
          <p className={styles.subtext}>Here&apos;s a summary of your tasks today.</p>
        </div>
        <Link href="/dashboard/tasks?new=1" className={styles.newBtn}>
          <Plus size={14} /> New Task
        </Link>
      </div>

      {/* Stats */}
      <div className={styles.statsGrid}>
        {STAT_CARDS.map(({ key, label, icon: Icon, iconBg, iconColor }) => (
          <div key={key} className={styles.statCard}>
            <div className={styles.statIcon} style={{ background: iconBg }}>
              <Icon size={18} style={{ color: iconColor }} />
            </div>
            <div className={styles.statBody}>
              <p className={styles.statValue}>
                {stats ? (stats as Record<string,number>)[key] : '—'}
              </p>
              <p className={styles.statLabel}>{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Progress */}
      {stats && stats.total > 0 && (
        <div className={styles.progressCard}>
          <div className={styles.progressHeader}>
            <span className={styles.progressTitle}>Overall Progress</span>
            <span className={styles.progressCount}>{stats.completed} / {stats.total} completed</span>
          </div>
          <div className={styles.progressTrack}>
            <div className={styles.progressFill} style={{ width: `${pct}%` }} />
          </div>
          <p className={styles.progressPct}>{pct}% of tasks completed</p>
        </div>
      )}

      {/* Recent tasks */}
      <div className={styles.recentCard}>
        <div className={styles.recentHeader}>
          <span className={styles.recentTitle}>Recent Tasks</span>
          <Link href="/dashboard/tasks" className={styles.viewAll}>
            View all <ArrowRight size={12} />
          </Link>
        </div>

        {isLoading ? (
          <div className={styles.loadingCenter}>
            <div className={styles.spinner} />
          </div>
        ) : tasks.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}><CheckSquare size={22} /></div>
            <p className={styles.emptyTitle}>No tasks yet</p>
            <p className={styles.emptyText}>Create your first task to get started</p>
            <Link href="/dashboard/tasks?new=1" className={styles.emptyBtn}>
              <Plus size={13} /> Create task
            </Link>
          </div>
        ) : (
          tasks.map((task) => (
            <div key={task.id} className={styles.taskRow}>
              <p className={`${styles.taskTitle} ${task.status === 'COMPLETED' ? styles.taskTitleDone : ''}`}>
                {task.title}
              </p>
              <div className={styles.badges}>
                <span className={`${styles.badge} ${PRIORITY_BADGE[task.priority]}`}>{task.priority}</span>
                <span className={`${styles.badge} ${STATUS_BADGE[task.status]}`}>{STATUS_LABEL[task.status]}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
