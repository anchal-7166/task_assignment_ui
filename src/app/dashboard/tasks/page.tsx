'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Plus, CheckSquare, LayoutGrid, List, Pencil, Trash2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/store';
import { fetchTasks, fetchStats, createTask, updateTask, deleteTask, toggleTask, setFilters, resetFilters } from '@/store/taskSlice';
import { Task, CreateTaskPayload, TaskFilters } from '@/src/types';
import TaskCard from '@/src/components/TaskCard';
import TaskModal from '@/src/components/TaskModal';
import DeleteDialog from '@/src/components/DeleteDialog';
import FilterBar from '@/src/components/FilterBar';
import Pagination from '@/src/components/Pagination';
import styles from './tasks.module.css';

type ViewMode = 'grid' | 'list';

const STATUS_BADGE: Record<string, string> = {
  PENDING: styles.badgePending, IN_PROGRESS: styles.badgeInProgress, COMPLETED: styles.badgeCompleted,
};
const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Pending', IN_PROGRESS: 'In Progress', COMPLETED: 'Completed',
};
const PRIORITY_BADGE: Record<string, string> = {
  LOW: styles.badgeLow, MEDIUM: styles.badgeMedium, HIGH: styles.badgeHigh,
};

export default function TasksPage() {
  const searchParams = useSearchParams();
  const dispatch     = useAppDispatch();
  const { tasks, filters, pagination, isLoading } = useAppSelector((s) => s.tasks);

  const [viewMode,     setViewMode]     = useState<ViewMode>('grid');
  const [modalOpen,    setModalOpen]    = useState(() => searchParams.get('new') === '1'); // ✅ fixed
  const [editingTask,  setEditingTask]  = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  // Initial load
 useEffect(() => {
    dispatch(fetchTasks(filters));
    dispatch(fetchStats());
  }, [dispatch]);

//   // Auto open modal if ?new=1
//   useEffect(() => {
//     if (searchParams.get('new') === '1') setModalOpen(true);
//   }, [searchParams]);

  // Re-fetch when filters change
  const handleFilterChange = useCallback((newFilters: Partial<TaskFilters>) => {
    const updated = { ...filters, ...newFilters, page: 1 };
    dispatch(setFilters(newFilters));
    dispatch(fetchTasks(updated));
  }, [dispatch, filters]);

  const handleReset = useCallback(() => {
    dispatch(resetFilters());
    dispatch(fetchTasks({ page: 1, limit: 10, status: '', priority: '', search: '', sortBy: 'createdAt', sortOrder: 'desc' }));
  }, [dispatch]);

  const handlePageChange = (page: number) => {
    const updated = { ...filters, page };
    dispatch(setFilters({ page }));
    dispatch(fetchTasks(updated));
  };

  // ─── CRUD handlers ───────────────────────────────────────────────────────────

  const handleCreate = async (payload: CreateTaskPayload) => {
    const result = await dispatch(createTask(payload));
    if (createTask.fulfilled.match(result)) {
      toast.success('Task created!');
      dispatch(fetchStats());
    } else {
      toast.error('Failed to create task');
      throw new Error('failed');
    }
  };

  const handleUpdate = async (payload: CreateTaskPayload) => {
    if (!editingTask) return;
    const result = await dispatch(updateTask({ id: editingTask.id, payload }));
    if (updateTask.fulfilled.match(result)) {
      toast.success('Task updated!');
      dispatch(fetchStats());
    } else {
      toast.error('Failed to update task');
      throw new Error('failed');
    }
  };

  const handleDelete = async (id: string) => {
    const result = await dispatch(deleteTask(id));
    if (deleteTask.fulfilled.match(result)) {
      toast.success('Task deleted');
      dispatch(fetchStats());
    } else {
      toast.error('Failed to delete task');
      throw new Error('failed');
    }
  };

  const handleToggle = async (id: string) => {
    const result = await dispatch(toggleTask(id));
    if (toggleTask.fulfilled.match(result)) {
      toast.success('Status updated');
      dispatch(fetchStats());
    } else {
      toast.error('Failed to update status');
    }
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setEditingTask(null);
  };

  const handleEditOpen = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>All Tasks</h1>
          <p className={styles.subtitle}>Create, manage and track all your tasks</p>
        </div>
        <div className={styles.headerRight}>
          {/* View toggle */}
          <div className={styles.viewToggle}>
            <button
              className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.viewBtnActive : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid view"
            >
              <LayoutGrid size={14} />
            </button>
            <button
              className={`${styles.viewBtn} ${viewMode === 'list' ? styles.viewBtnActive : ''}`}
              onClick={() => setViewMode('list')}
              title="List view"
            >
              <List size={14} />
            </button>
          </div>

          <button className={styles.newBtn} onClick={() => setModalOpen(true)}>
            <Plus size={14} /> New Task
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.filterCard}>
        <FilterBar
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleReset}
          totalCount={pagination?.total ?? 0}
        />
      </div>

      {/* Content */}
      {isLoading ? (
        <div className={styles.loadingCenter}>
          <div className={styles.spinner} />
          <p className={styles.loadingText}>Loading tasks…</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}><CheckSquare size={24} /></div>
          <p className={styles.emptyTitle}>No tasks found</p>
          <p className={styles.emptyText}>
            {filters.search || filters.status || filters.priority
              ? 'Try adjusting your filters'
              : 'Create your first task to get started'}
          </p>
          {!filters.search && !filters.status && !filters.priority && (
            <button className={styles.emptyBtn} onClick={() => setModalOpen(true)}>
              <Plus size={13} /> Create task
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <>
          <div className={styles.grid}>
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={handleEditOpen}
                onDelete={setDeletingTask}
                onToggle={handleToggle}
              />
            ))}
          </div>
          {pagination && <Pagination pagination={pagination} onPageChange={handlePageChange} />}
        </>
      ) : (
        <>
          <div className={styles.listCard}>
            <div className={styles.listHeader}>
              <span>Task</span>
              <span>Priority</span>
              <span>Status</span>
              <span>Actions</span>
            </div>
            {tasks.map((task) => {
              const isDone = task.status === 'COMPLETED';
              return (
                <div key={task.id} className={styles.listRow}>
                  {/* Title cell */}
                  <div className={styles.listTitleCell}>
                    <button
                      className={`${styles.listToggle} ${isDone ? styles.listToggleDone : ''}`}
                      onClick={() => handleToggle(task.id)}
                    >
                      {isDone && (
                        <svg width="9" height="9" viewBox="0 0 12 12" fill="none">
                          <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </button>
                    <span className={`${styles.listTitle} ${isDone ? styles.listTitleDone : ''}`}>
                      {task.title}
                    </span>
                  </div>

                  {/* Priority */}
                  <span className={`${styles.badge} ${PRIORITY_BADGE[task.priority]}`}>
                    {task.priority}
                  </span>

                  {/* Status */}
                  <span className={`${styles.badge} ${STATUS_BADGE[task.status]}`}>
                    {STATUS_LABEL[task.status]}
                  </span>

                  {/* Actions */}
                  <div className={styles.listActions}>
                    <button
                      className={`${styles.listActionBtn} ${styles.listActionBtnEdit}`}
                      onClick={() => handleEditOpen(task)}
                      title="Edit"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      className={`${styles.listActionBtn} ${styles.listActionBtnDelete}`}
                      onClick={() => setDeletingTask(task)}
                      title="Delete"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          {pagination && <Pagination pagination={pagination} onPageChange={handlePageChange} />}
        </>
      )}

      {/* Modals */}
      <TaskModal
        isOpen={modalOpen}
        onClose={handleModalClose}
        onSubmit={editingTask ? handleUpdate : handleCreate}
        editTask={editingTask}
      />
      <DeleteDialog
        task={deletingTask}
        onConfirm={handleDelete}
        onClose={() => setDeletingTask(null)}
      />
    </div>
  );
}
