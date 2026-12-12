
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((previous) => !previous)}
      />

      <div
        className={`main-content ${
          collapsed ? 'main-content-expanded' : ''
        }`}
      >
        <Header />

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
