'use client';

import { Task } from '@/src/types';
import { format } from 'date-fns';
import { Calendar, Pencil, Trash2 } from 'lucide-react';
import styles from './TaskCard.module.css';

interface Props {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onToggle: (id: string) => void;
}

const STATUS_BADGE: Record<string, string> = {
  PENDING:     styles.badgePending,
  IN_PROGRESS: styles.badgeInProgress,
  COMPLETED:   styles.badgeCompleted,
};

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Pending', IN_PROGRESS: 'In Progress', COMPLETED: 'Completed',
};

const PRIORITY_BADGE: Record<string, string> = {
  LOW: styles.badgeLow, MEDIUM: styles.badgeMedium, HIGH: styles.badgeHigh,
};

const PRIORITY_STRIP: Record<string, string> = {
  HIGH: styles.priorityHigh, MEDIUM: styles.priorityMedium, LOW: styles.priorityLow,
};

export default function TaskCard({ task, onEdit, onDelete, onToggle }: Props) {
  const isDone = task.status === 'COMPLETED';

  return (
    <div className={`${styles.card} ${isDone ? styles.cardDone : ''} ${PRIORITY_STRIP[task.priority] ?? ''}`}>
      {/* Top row */}
      <div className={styles.topRow}>
        <button
          className={`${styles.toggleBtn} ${isDone ? styles.toggleBtnDone : ''}`}
          onClick={() => onToggle(task.id)}
          title="Toggle status"
        >
          {isDone && (
            <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
              <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>

        <div className={styles.titleBlock}>
          <p className={`${styles.title} ${isDone ? styles.titleDone : ''}`}>{task.title}</p>
          {task.description && (
            <p className={styles.description}>{task.description}</p>
          )}
        </div>

        <div className={styles.actions}>
          <button
            className={`${styles.actionBtn} ${styles.actionBtnEdit}`}
            onClick={() => onEdit(task)}
            title="Edit"
          >
            <Pencil size={13} />
          </button>
          <button
            className={`${styles.actionBtn} ${styles.actionBtnDelete}`}
            onClick={() => onDelete(task)}
            title="Delete"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className={styles.footerRow}>
        <span className={`${styles.badge} ${PRIORITY_BADGE[task.priority]}`}>{task.priority}</span>
        <span className={`${styles.badge} ${STATUS_BADGE[task.status]}`}>{STATUS_LABEL[task.status]}</span>
        {task.dueDate && (
          <span className={styles.dueDate}>
            <Calendar size={10} />
            {format(new Date(task.dueDate), 'MMM d, yyyy')}
          </span>
        )}
      </div>
    </div>
  );
}
