import React, { useEffect, useRef } from 'react';
import { useSetAtom } from 'jotai';
import { useLocation } from 'react-router-dom';
import { ToolBar } from './ToolBar';
import { ChatSession } from './ChatSession';
import { useLayout } from '@/common/hooks/useLayout';
import { useReplayMode } from '@/common/hooks/useReplayMode';
import { useIsMobile } from '@/common/hooks/useMediaQuery';
import { sidebarCollapsedAtom } from '@/common/state/atoms/ui';
import { AnimatePresence, motion } from 'framer-motion';

export const SidebarContainer: React.FC = () => {
  const { isSidebarCollapsed, toggleSidebar } = useLayout();
  const setSidebarCollapsed = useSetAtom(sidebarCollapsedAtom);
  const { isReplayMode } = useReplayMode();
  const isMobile = useIsMobile();
  const location = useLocation();
  const previousPathRef = useRef(location.pathname);

  // On phones the task list covers the whole screen, so close it once the
  // user has picked a task (the route changes).
  useEffect(() => {
    if (previousPathRef.current === location.pathname) return;
    previousPathRef.current = location.pathname;
    if (isMobile) setSidebarCollapsed(true);
  }, [location.pathname, isMobile, setSidebarCollapsed]);

  // On phones the vertical ToolBar is replaced by MobileNavActions in the top bar.
  const toolBar = (
    <div className="hidden md:flex h-full pb-2 lg:pb-3">
      <ToolBar />
    </div>
  );

  // In replay mode, only show the ToolBar
  if (isReplayMode) {
    return toolBar;
  }

  return (
    <>
      {toolBar}

      {/* Modal overlay and ChatSession */}
      <AnimatePresence>
        {!isSidebarCollapsed && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-lg z-40"
              onClick={toggleSidebar} // Close modal when clicking backdrop
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed left-0 top-0 h-full z-50 max-w-[85vw] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] bg-white dark:bg-gray-900"
            >
              <ChatSession isCollapsed={false} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default SidebarContainer;
