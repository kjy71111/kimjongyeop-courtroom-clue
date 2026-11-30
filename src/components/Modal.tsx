import type { ReactNode } from 'react';

export function Modal({
  children,
  onClose,
  labelledBy,
  wide = false,
}: {
  children: ReactNode;
  onClose?: () => void;
  labelledBy?: string;
  wide?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink-950/80 p-3 backdrop-blur-[2px] sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      onClick={onClose}
    >
      <div
        className={`animate-pop max-h-[92dvh] w-full overflow-y-auto thin-scroll rounded-2xl border border-navy-600/80 bg-[linear-gradient(180deg,#0d1628,#0a1120)] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.95)] ${
          wide ? 'max-w-md' : 'max-w-sm'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
