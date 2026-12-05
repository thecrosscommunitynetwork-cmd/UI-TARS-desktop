import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useParams, useNavigate, useLocation } from 'react-router-dom';
import { Layout } from './Layout';
import { useSession } from '@/common/hooks/useSession';
import HomePage from '@/standalone/home/HomePage';
import CreatingPage from '@/standalone/home/CreatingPage';
import { useReplayMode } from '@/common/hooks/useReplayMode';
import { SessionRouter } from './Router/SessionRouter';
import { Sidebar } from '@/standalone/sidebar';
import { Navbar } from '@/standalone/navbar';
import { isSidebarEnabled, isHomeEnabled } from '@/config/web-ui-config';
import { MobileNavActions } from '@/standalone/sidebar/MobileNavActions';

export const App: React.FC = () => {
  const { initConnectionMonitoring, loadSessions, connectionStatus, activeSessionId } =
    useSession();
  const { isReplayMode } = useReplayMode();
  const sidebarEnabled = isSidebarEnabled();
  const homeEnabled = isHomeEnabled();

  useEffect(() => {
    if (isReplayMode) {
      console.log('[ReplayMode] Skipping connection initialization in replay mode');
      return;
    }

    const initialize = async () => {
      const cleanup = initConnectionMonitoring();
      // Load sessions after connection monitoring is initialized
      // The connection monitoring will handle loading sessions when connected
      return cleanup;
    };

    const cleanupPromise = initialize();

    return () => {
      cleanupPromise.then((cleanup) => {
        if (typeof cleanup === 'function') {
          cleanup();
        }
      });
    };
  }, [initConnectionMonitoring, isReplayMode]);

  if (isReplayMode) {
    console.log('[ReplayMode] Rendering replay layout directly');
    return (
      <div className="flex app-viewport-height bg-[#F2F3F5] dark:bg-gray-900 text-gray-900 dark:text-gray-100 overflow-hidden">
        {sidebarEnabled && <Sidebar />}
        <div className="flex-1 flex flex-col overflow-hidden">
          <Navbar />
          <Layout isReplayMode={true} />
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {homeEnabled && (
        <Route
          path="/"
          element={
            <div className="flex app-viewport-height bg-[#F2F3F5] dark:bg-gray-900 text-gray-900 dark:text-gray-100">
              {sidebarEnabled && <Sidebar />}
              <div className="flex-1 flex flex-col overflow-hidden">
                <MobileTopBar showMenu={sidebarEnabled} />
                <div className="flex-1 overflow-y-auto">
                  <HomePage />
                </div>
              </div>
            </div>
          }
        />
      )}
      {homeEnabled && (
        <Route
          path="/creating"
          element={
            <div className="flex app-viewport-height bg-[#F2F3F5] dark:bg-gray-900 text-gray-900 dark:text-gray-100">
              {sidebarEnabled && <Sidebar />}
              <div className="flex-1 flex flex-col overflow-hidden">
                <MobileTopBar showMenu={sidebarEnabled} />
                <div className="flex-1 overflow-y-auto">
                  <CreatingPage />
                </div>
              </div>
            </div>
          }
        />
      )}
      <Route
        path="/:sessionId"
        element={
          <div className="flex app-viewport-height bg-[#F2F3F5] dark:bg-gray-900 text-gray-900 dark:text-gray-100 overflow-hidden">
            {sidebarEnabled && <Sidebar />}
            <div className="flex-1 flex flex-col overflow-hidden">
              <Navbar />
              <SessionRouter>
                <Layout />
              </SessionRouter>
            </div>
          </div>
        }
      />
    </Routes>
  );
};

/** Top bar for pages without a Navbar, shown only on phones. */
const MobileTopBar: React.FC<{ showMenu: boolean }> = ({ showMenu }) => (
  <div className="md:hidden h-12 flex-shrink-0 flex items-center px-2 pt-[env(safe-area-inset-top)] box-content">
    <MobileNavActions showMenu={showMenu} showNewTask={false} />
  </div>
);
