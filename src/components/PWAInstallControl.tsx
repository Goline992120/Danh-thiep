import React, { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { isIOSDevice } from '../config/profile';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export const PWAInstallControl: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const standalone =
      (typeof window.matchMedia === 'function' &&
        window.matchMedia('(display-mode: standalone)').matches) ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    setIsInstalled(standalone);
    setIsIOS(isIOSDevice());

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
    } catch {
      // Safely ignore cancelled or unsupported prompt errors
    }
  };

  return (
    <>
      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-sm rounded-xl border border-[#e2bd73]/40 bg-[#142034] px-4 py-2.5 text-center text-[12px] font-medium text-[#f3e0b0] shadow-lg"
        >
          Đang ngoại tuyến — Danh thiếp vẫn hoạt động từ bộ nhớ đệm.
        </div>
      )}

      {!isInstalled && (deferredPrompt || isIOS) && (
        <button
          type="button"
          onClick={() => {
            if (deferredPrompt) {
              void handleInstall();
            } else {
              setShowIOSGuide(true);
            }
          }}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#e2bd73]/35 bg-[#e2bd73]/10 px-3.5 text-[12px] font-semibold text-[#e2bd73] transition-colors hover:bg-[#e2bd73]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2bd73]"
        >
          {deferredPrompt ? (
            <>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cài App</span>
            </>
          ) : (
            <>
              <Share className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ghim iPhone</span>
            </>
          )}
        </button>
      )}

      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Hướng dẫn ghim ứng dụng trên iPhone"
          onClick={() => setShowIOSGuide(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060a12]/82 p-5 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[360px] rounded-[24px] border border-[#e2bd73]/35 bg-[#10192a] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display-serif text-[19px] font-bold text-[#e2bd73]">
                Ghim lên màn hình iPhone
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#e2bd73]/22 text-[#e2bd73] hover:bg-[#e2bd73]/15"
                aria-label="Đóng hướng dẫn"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <ol className="mt-4 space-y-2.5 text-[14px] leading-relaxed text-[#d2dae7]">
              <li>1. Mở trang bằng trình duyệt <strong className="text-[#f3efe6]">Safari</strong>.</li>
              <li>2. Bấm biểu tượng <strong className="text-[#f3efe6]">Chia sẻ</strong> ở thanh dưới cùng.</li>
              <li>3. Chọn <strong className="text-[#e2bd73]">Thêm vào MH chính</strong> → bấm <strong className="text-[#f3efe6]">Thêm</strong>.</li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="gold-button-primary mt-5 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl text-[14px] font-semibold"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      )}
    </>
  );
};
