import React, { useCallback, useState } from 'react';
import { FiMenu, FiPlus } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useSession } from '@/common/hooks/useSession';
import { useLayout } from '@/common/hooks/useLayout';
import { useReplayMode } from '@/common/hooks/useReplayMode';
import { getAgentTitle, getLogoUrl } from '@/config/web-ui-config';

/**
 * Phone replacement for the vertical ToolBar: menu (task history), logo
 * (home) and new task, laid out horizontally so the chat gets the full
 * screen width. Rendered only below the `md` breakpoint.
 */
export const MobileNavActions: React.FC<{ showNewTask?: boolean; showMenu?: boolean }> = ({
  showNewTask = true,
  showMenu = true,
}) => {
  const navigate = useNavigate();
  const { isReplayMode } = useReplayMode();
  const { createSession, connectionStatus } = useSession();
  const { toggleSidebar } = useLayout();
  const [isCreatingSession, setIsCreatingSession] = useState(false);

  const handleNewSession = useCallback(async () => {
    if (isCreatingSession || !connectionStatus.connected) return;
    setIsCreatingSession(true);
    try {
      const sessionId = await createSession();
      navigate(`/${sessionId}`);
    } catch (error) {
      console.error('Failed to create new session:', error);
    } finally {
      setIsCreatingSession(false);
    }
  }, [createSession, navigate, isCreatingSession, connectionStatus.connected]);

  const buttonClass =
    'w-10 h-10 rounded-xl flex items-center justify-center text-gray-700 dark:text-gray-200 active:bg-gray-200/70 dark:active:bg-gray-700/60 transition-colors disabled:opacity-40';

  return (
    <div className="flex items-center gap-1 md:hidden">
      {!isReplayMode && showMenu && (
        <button
          type="button"
          onClick={toggleSidebar}
          className={buttonClass}
          aria-label="Open task history"
        >
          <FiMenu size={20} />
        </button>
      )}
      <button
        type="button"
        onClick={() => navigate('/')}
        className={buttonClass}
        aria-label="Back to home"
      >
        <img src={getLogoUrl()} alt={getAgentTitle()} className="w-6 h-6 rounded-lg" />
      </button>
      {!isReplayMode && showNewTask && (
        <button
          type="button"
          onClick={handleNewSession}
          disabled={!connectionStatus.connected || isCreatingSession}
          className={buttonClass}
          aria-label={isCreatingSession ? 'Creating new task' : 'New task'}
        >
          {isCreatingSession ? (
            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : (
            <FiPlus size={20} />
          )}
        </button>
      )}
    </div>
  );
};
