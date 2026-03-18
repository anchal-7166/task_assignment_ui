'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, X, ChevronDown } from 'lucide-react';
import { TaskFilters, TaskStatus, TaskPriority } from '@/src/types';
import styles from './FilterBar.module.css';

interface Props {
  filters: TaskFilters;
  onFilterChange: (f: Partial<TaskFilters>) => void;
  onReset: () => void;
  totalCount: number;
}

export default function FilterBar({ filters, onFilterChange, onReset, totalCount }: Props) {
  const [searchInput, setSearchInput] = useState(filters.search ?? '');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (searchInput !== filters.search) onFilterChange({ search: searchInput });
    }, 400);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [searchInput]);

  const hasFilters = !!filters.status || !!filters.priority || !!filters.search;

  return (
    <div className={styles.root}>
      {/* Search row */}
      <div className={styles.searchRow}>
        <div className={styles.searchWrap}>
          <Search size={13} className={styles.searchIcon} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search tasks…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          {searchInput && (
            <button className={styles.clearSearch} onClick={() => { setSearchInput(''); onFilterChange({ search: '' }); }}>
              <X size={12} />
            </button>
          )}
        </div>
        <span className={styles.count}>{totalCount} task{totalCount !== 1 ? 's' : ''}</span>
      </div>

      {/* Filters row */}
      <div className={styles.filtersRow}>
        {/* Status */}
        <div className={styles.selectWrap}>
          <select
            className={`${styles.select} ${filters.status ? styles.selectActive : ''}`}
            value={filters.status ?? ''}
            onChange={(e) => onFilterChange({ status: e.target.value as TaskStatus | '' })}
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
          <ChevronDown size={10} className={styles.chevron} />
        </div>

        {/* Priority */}
        <div className={styles.selectWrap}>
          <select
            className={`${styles.select} ${filters.priority ? styles.selectActive : ''}`}
            value={filters.priority ?? ''}
            onChange={(e) => onFilterChange({ priority: e.target.value as TaskPriority | '' })}
          >
            <option value="">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
          <ChevronDown size={10} className={styles.chevron} />
        </div>

        {/* Sort */}
        <div className={styles.selectWrap}>
          <select
            className={styles.select}
            value={filters.sortBy ?? 'createdAt'}
            onChange={(e) => onFilterChange({ sortBy: e.target.value })}
          >
            <option value="createdAt">Date Created</option>
            <option value="updatedAt">Last Updated</option>
            <option value="dueDate">Due Date</option>
            <option value="title">Title</option>
          </select>
          <ChevronDown size={10} className={styles.chevron} />
        </div>

        {/* Sort direction */}
        <button
          className={styles.sortDirBtn}
          onClick={() => onFilterChange({ sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc' })}
        >
          {filters.sortOrder === 'asc' ? '↑ Asc' : '↓ Desc'}
        </button>

        {/* Reset */}
        {hasFilters && (
          <button className={styles.resetBtn} onClick={onReset}>
            <X size={11} /> Clear
          </button>
        )}
      </div>
    </div>
  );
}
