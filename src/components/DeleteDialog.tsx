'use client';

import { useState } from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { Task } from '@/src/types';
import styles from './DeleteDialog.module.css';

interface Props {
  task: Task | null;
  onConfirm: (id: string) => Promise<void>;
  onClose: () => void;
}

export default function DeleteDialog({ task, onConfirm, onClose }: Props) {
  const [deleting, setDeleting] = useState(false);

  if (!task) return null;

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      await onConfirm(task.id);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.backdrop} onClick={onClose} />
      <div className={styles.dialog}>
        <div className={styles.iconWrap}>
          <AlertTriangle size={20} className={styles.icon} />
        </div>
        <h3 className={styles.title}>Delete task?</h3>
        <p className={styles.body}>
          <strong>&ldquo;{task.title}&rdquo;</strong> will be permanently deleted.
          This action cannot be undone.
        </p>
        <div className={styles.actions}>
          <button className={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button className={styles.deleteBtn} onClick={handleConfirm} disabled={deleting}>
            {deleting ? <div className={styles.spinner} /> : <Trash2 size={14} />}
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
