
import { NavLink } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Database,
  FlaskConical,
  LayoutDashboard,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

const navigation = [
  {
    title: 'WORKSPACE',
    items: [
      { name: 'Overview', path: '/', icon: LayoutDashboard },
      { name: 'Experiments', path: '/experiments', icon: FlaskConical },
      { name: 'Datasets', path: '/datasets', icon: Database },
    ],
  },
  {
    title: 'EVALUATION',
    items: [
      { name: 'Evaluation Runs', path: '/evaluation-runs', icon: Activity },
      { name: 'Regression Reports', path: '/regression-reports', icon: ShieldCheck },
    ],
  },
];

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

export default function Sidebar({
  collapsed = false,
  onToggle,
}: SidebarProps) {
  return (
    <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <div className="sidebar-brand">
        <div className="brand-icon">
          <BarChart3 size={21} />
        </div>

        {!collapsed && (
          <div className="brand-text">
            <h2>RAG<span>Harness</span></h2>
            <p>Evaluation Platform</p>
          </div>
        )}

        <button
          className="sidebar-toggle"
          onClick={onToggle}
          aria-label="Toggle sidebar"
        >
          {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
        </button>
      </div>

      <div className="sidebar-navigation">
        {navigation.map((group) => (
          <div className="nav-group" key={group.title}>
            {!collapsed && (
              <p className="nav-group-title">{group.title}</p>
            )}

            {group.items.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'active' : ''}`
                  }
                  title={collapsed ? item.name : undefined}
                >
                  <Icon size={19} strokeWidth={1.8} />
                  {!collapsed && <span>{item.name}</span>}
                </NavLink>
              );
            })}
          </div>
        ))}
      </div>

      {!collapsed && (
        <div className="sidebar-footer">
          <div className="system-indicator">
            <span className="status-dot" />
            <span>Platform initialized</span>
          </div>
          <p>RAG Harness v1.0.0</p>
        </div>
      )}
    </aside>
  );
}
