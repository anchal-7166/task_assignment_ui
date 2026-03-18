import styles from './auth.module.css';

const FEATURES = [
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
    title: 'Task Management',
    desc: 'Create, edit and delete tasks with full control over every detail.',
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ),
    title: 'Priority Levels',
    desc: 'Assign Low, Medium, or High priority to focus on what matters most.',
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
      </svg>
    ),
    title: 'Status Tracking',
    desc: 'Track every task through Pending, In Progress, and Completed stages.',
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
    title: 'Due Dates',
    desc: 'Set deadlines on tasks so nothing slips through the cracks.',
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
      </svg>
    ),
    title: 'Filter & Search',
    desc: 'Instantly find tasks by title, status, or priority with live search.',
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 20V10" /><path d="M12 20V4" /><path d="M6 20v-6" />
      </svg>
    ),
    title: 'Progress Dashboard',
    desc: 'Visualise your progress with stats and a real-time completion tracker.',
  },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.root}>
      {/* Left branding panel */}
      <div className={styles.panel}>
        {/* Logo */}
        <div className={styles.panelLogo}>
          <div className={styles.panelLogoIcon}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M3 5h12M3 9h8M3 13h10" stroke="white" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <span className={styles.panelLogoText}>TaskFlow</span>
        </div>

        {/* App description */}
        <div className={styles.panelContent}>
          <h2 className={styles.panelHeading}>Everything you need to stay on top of your work</h2>
          <p className={styles.panelSubtext}>
            TaskFlow is a personal task manager that helps you organise your work, track progress and meet every deadline.
          </p>

          {/* Feature list */}
          <div className={styles.featureList}>
            {FEATURES.map(({ icon, title, desc }) => (
              <div key={title} className={styles.featureItem}>
                <div className={styles.featureIcon}>{icon}</div>
                <div className={styles.featureBody}>
                  <p className={styles.featureTitle}>{title}</p>
                  <p className={styles.featureDesc}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className={styles.panelFooter}>© 2026 TaskFlow. All rights reserved.</p>
      </div>

      {/* Right form panel */}
      <div className={styles.formSide}>
        <div className={styles.formWrapper}>
          {/* Mobile logo */}
          <div className={styles.mobileLogo}>
            <div className={styles.mobileLogoIcon}>
              <svg width="14" height="14" viewBox="0 0 18 18" fill="none">
                <path d="M3 5h12M3 9h8M3 13h10" stroke="white" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <span className={styles.mobileLogoText}>TaskFlow</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}