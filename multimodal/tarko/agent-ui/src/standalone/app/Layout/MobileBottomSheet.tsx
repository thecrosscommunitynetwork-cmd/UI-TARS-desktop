import React, { useEffect } from 'react';
import { motion, AnimatePresence, useDragControls, type PanInfo } from 'framer-motion';
import { FiX, FiMaximize2, FiMinimize2 } from 'react-icons/fi';
import { WorkspacePanel } from '@/standalone/workspace/WorkspacePanel';

interface MobileBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

const CLOSE_DRAG_DISTANCE_PX = 120;
const CLOSE_DRAG_VELOCITY = 500;

export const MobileBottomSheet: React.FC<MobileBottomSheetProps> = ({
  isOpen,
  onClose,
  isFullscreen,
  onToggleFullscreen,
}) => {
  // Only the handle/header starts a drag, so scrolling the workspace content
  // doesn't drag the whole sheet down.
  const dragControls = useDragControls();

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > CLOSE_DRAG_DISTANCE_PX || info.velocity.y > CLOSE_DRAG_VELOCITY) {
      onClose();
    }
  };

  // Close on Escape and stop the page behind from scrolling while open.
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 z-40"
            onClick={onClose}
          />

          {/* Bottom Sheet */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Workspace"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            drag="y"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={handleDragEnd}
            style={{ height: isFullscreen ? '100dvh' : '90dvh' }}
            className={`fixed inset-x-0 bottom-0 max-h-[100dvh] bg-white dark:bg-gray-900 shadow-2xl z-50 flex flex-col pb-[env(safe-area-inset-bottom)] transition-[height,border-radius] duration-300 ${
              isFullscreen ? 'rounded-none pt-[env(safe-area-inset-top)]' : 'rounded-t-2xl'
            }`}
          >
            {/* Drag handle + header */}
            <div
              className="flex-shrink-0 touch-none select-none"
              onPointerDown={(event) => dragControls.start(event)}
            >
              <div className="flex justify-center pt-2.5 pb-1.5 cursor-grab active:cursor-grabbing">
                <div className="w-10 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full" />
              </div>

              <div className="flex items-center justify-between pl-4 pr-2 pb-2 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                  Workspace
                </h3>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={onToggleFullscreen}
                    aria-label={isFullscreen ? 'Exit full screen' : 'Full screen'}
                    className="w-10 h-10 flex items-center justify-center rounded-lg active:bg-gray-100 dark:active:bg-gray-800 transition-colors"
                  >
                    {isFullscreen ? (
                      <FiMinimize2 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    ) : (
                      <FiMaximize2 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    )}
                  </button>
                  <button
                    type="button"
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={onClose}
                    aria-label="Close workspace"
                    className="w-10 h-10 flex items-center justify-center rounded-lg active:bg-gray-100 dark:active:bg-gray-800 transition-colors"
                  >
                    <FiX className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  </button>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-h-0 overflow-hidden">
              <div className="h-full mobile-workspace overscroll-contain">
                <WorkspacePanel />
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
