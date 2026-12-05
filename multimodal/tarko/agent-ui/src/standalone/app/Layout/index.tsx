import React, { useEffect } from 'react';
import { useAtom, useSetAtom, useAtomValue } from 'jotai';
import { ChatPanel } from '@/standalone/chat/ChatPanel';
import { WorkspacePanel } from '@/standalone/workspace/WorkspacePanel';
import { useSession } from '@/common/hooks/useSession';
import { useReplayMode } from '@/common/hooks/useReplayMode';
import {
  layoutModeAtom,
  initializeLayoutModeAtom,
  mobileBottomSheetAtom,
  closeMobileBottomSheetAtom,
  toggleMobileBottomSheetFullscreenAtom,
} from '@/common/state/atoms/ui';
import { eventStreamModalOpenAtom } from '@/common/state/atoms/eventStreamModal';
import { EventStreamModal } from '@/standalone/modals/EventStreamModal';
import { isEventStreamViewerEnabled } from '@/config/web-ui-config';
import { useIsMobile } from '@/common/hooks/useMediaQuery';
import { Shell } from './Shell';
import { MobileBottomSheet } from './MobileBottomSheet';
import './Layout.css';
import classNames from 'classnames';

interface LayoutProps {
  isReplayMode?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ isReplayMode: propIsReplayMode }) => {
  const { isReplayMode: contextIsReplayMode } = useReplayMode();
  const [layoutMode] = useAtom(layoutModeAtom);
  const initializeLayoutMode = useSetAtom(initializeLayoutModeAtom);
  const mobileBottomSheet = useAtomValue(mobileBottomSheetAtom);
  const closeMobileBottomSheet = useSetAtom(closeMobileBottomSheetAtom);
  const toggleMobileBottomSheetFullscreen = useSetAtom(toggleMobileBottomSheetFullscreenAtom);
  const [isEventStreamModalOpen, setIsEventStreamModalOpen] = useAtom(eventStreamModalOpenAtom);
  const enableEventStreamViewer = isEventStreamViewerEnabled();
  const isMobile = useIsMobile();

  const isReplayMode = propIsReplayMode !== undefined ? propIsReplayMode : contextIsReplayMode;

  useEffect(() => {
    initializeLayoutMode();
  }, [initializeLayoutMode]);

  return (
    <div
      className={classNames(
        'flex-1 flex flex-col overflow-hidden px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:pl-0 md:pb-2 lg:pr-3 lg:pb-3',
        {
          'md:ml-3': isReplayMode,
        },
      )}
    >
      {/* Render only one layout: mounting both (one hidden) would run ChatPanel twice. */}
      {!isMobile ? (
        <div className="flex gap-3 flex-1 min-h-0">
          <div
            className={classNames(
              'flex flex-col overflow-hidden transition-all duration-300 ease-in-out',
              {
                'flex-1': layoutMode === 'default',
                'flex-[1_1_33.333%]': layoutMode === 'narrow-chat',
              },
            )}
          >
            <Shell className="h-full rounded-xl shadow-lg shadow-gray-200/50 dark:shadow-gray-950/20">
              <ChatPanel />
            </Shell>
          </div>

          <div
            className={classNames(
              'flex flex-col overflow-hidden transition-all duration-300 ease-in-out',
              {
                'flex-1': layoutMode === 'default',
                'flex-[2_1_66.667%]': layoutMode === 'narrow-chat',
              },
            )}
          >
            <Shell className="h-full rounded-xl shadow-lg shadow-gray-200/50 dark:shadow-gray-950/20">
              <WorkspacePanel />
            </Shell>
          </div>
        </div>
      ) : (
        <div className="flex flex-col flex-1 min-h-0">
          <Shell className="h-full rounded-xl shadow-lg shadow-gray-200/50 dark:shadow-gray-950/20">
            <ChatPanel />
          </Shell>
        </div>
      )}

      <MobileBottomSheet
        isOpen={isMobile && mobileBottomSheet.isOpen}
        isFullscreen={mobileBottomSheet.isFullscreen}
        onClose={closeMobileBottomSheet}
        onToggleFullscreen={toggleMobileBottomSheetFullscreen}
      />

      {/* Event Stream Modal */}
      {enableEventStreamViewer && (
        <EventStreamModal
          isOpen={isEventStreamModalOpen}
          onClose={() => setIsEventStreamModalOpen(false)}
        />
      )}
    </div>
  );
};
