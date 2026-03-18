'use client';

import { useState, useEffect, FormEvent } from 'react';
import { X, Save } from 'lucide-react';
import { Task, CreateTaskPayload, TaskStatus, TaskPriority } from '@/src/types';
import styles from './TaskModal.module.css';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateTaskPayload) => Promise<void>;
  editTask?: Task | null;
}

export default function TaskModal({ isOpen, onClose, onSubmit, editTask }: Props) {
  const [form, setForm] = useState({
    title: '', description: '', status: 'PENDING' as TaskStatus,
    priority: 'MEDIUM' as TaskPriority, dueDate: '',
  });
  const [errors, setErrors]       = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editTask) {
      setForm({
        title:       editTask.title,
        description: editTask.description ?? '',
        status:      editTask.status,
        priority:    editTask.priority,
        dueDate:     editTask.dueDate ? editTask.dueDate.slice(0, 10) : '',
      });
    } else {
      setForm({ title: '', description: '', status: 'PENDING', priority: 'MEDIUM', dueDate: '' });
    }
    setErrors({});
  }, [editTask, isOpen]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim())        e.title = 'Title is required';
    else if (form.title.length > 200) e.title = 'Max 200 characters';
    if (form.description.length > 2000) e.description = 'Max 2000 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        title:       form.title.trim(),
        description: form.description.trim() || undefined,
        status:      form.status,
        priority:    form.priority,
        dueDate:     form.dueDate || null,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.backdrop} onClick={onClose} />
      <div className={styles.modal}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>{editTask ? 'Edit Task' : 'New Task'}</h2>
          <button className={styles.closeBtn} onClick={onClose}><X size={16} /></button>
        </div>

        {/* Form */}
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {/* Title */}
          <div className={styles.field}>
            <label className={styles.label}>Title <span className={styles.required}>*</span></label>
            <input
              type="text"
              className={`${styles.input} ${errors.title ? styles.inputError : ''}`}
              placeholder="What needs to be done?"
              value={form.title}
              onChange={(e) => { setForm(p => ({ ...p, title: e.target.value })); setErrors(p => ({ ...p, title: '' })); }}
            />
            {errors.title && <span className={styles.errorMsg}>{errors.title}</span>}
          </div>

          {/* Description */}
          <div className={styles.field}>
            <label className={styles.label}>Description</label>
            <textarea
              className={styles.textarea}
              placeholder="Add details (optional)"
              rows={3}
              value={form.description}
              onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))}
            />
            {errors.description && <span className={styles.errorMsg}>{errors.description}</span>}
          </div>

          {/* Status + Priority */}
          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>Status</label>
              <select
                className={styles.select}
                value={form.status}
                onChange={(e) => setForm(p => ({ ...p, status: e.target.value as TaskStatus }))}
              >
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Priority</label>
              <select
                className={styles.select}
                value={form.priority}
                onChange={(e) => setForm(p => ({ ...p, priority: e.target.value as TaskPriority }))}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          </div>

          {/* Due date */}
          <div className={styles.field}>
            <label className={styles.label}>Due Date</label>
            <input
              type="date"
              className={styles.input}
              value={form.dueDate}
              onChange={(e) => setForm(p => ({ ...p, dueDate: e.target.value }))}
            />
          </div>
        </form>

        {/* Footer */}
        <div className={styles.footer}>
          <button className={styles.cancelBtn} onClick={onClose} type="button">Cancel</button>
          <button
            className={styles.submitBtn}
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? <div className={styles.spinner} /> : <Save size={14} />}
            {editTask ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </div>
    </div>
  );
}
