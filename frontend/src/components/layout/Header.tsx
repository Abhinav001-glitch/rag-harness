
import { Bell, ChevronRight, CircleHelp, Search } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const pageTitles: Record<string, string> = {
  '/': 'Overview',
  '/experiments': 'Experiments',
  '/datasets': 'Datasets',
  '/evaluation-runs': 'Evaluation Runs',
  '/regression-reports': 'Regression Reports',
};

export default function Header() {
  const location = useLocation();

  const currentPage = pageTitles[location.pathname] || 'Dashboard';

  return (
    <header className="top-header">
      <div className="header-breadcrumb">
        <span>Workspace</span>
        <ChevronRight size={15} />
        <strong>{currentPage}</strong>
      </div>

      <div className="header-actions">
        <div className="header-status">
          <span className="status-dot" />
          <span>System online</span>
        </div>

        <button className="header-icon" aria-label="Search">
          <Search size={18} />
        </button>

        <button className="header-icon" aria-label="Notifications">
          <Bell size={18} />
        </button>

        <button className="header-icon" aria-label="Help">
          <CircleHelp size={18} />
        </button>

        <div className="profile-avatar" title="RAG Harness user">
          RH
        </div>
      </div>
    </header>
  );
}
