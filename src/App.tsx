import React, { useState } from 'react';
import {
  Check,
  Copy,
  Globe,
  MessageCircle,
  Phone,
  Share2,
  UserPlus,
} from 'lucide-react';
import { BusinessCard3D } from './components/BusinessCard3D';
import { DynamicQRPanel } from './components/DynamicQRPanel';
import { PWAInstallControl } from './components/PWAInstallControl';
import {
  PROFILE,
  copyTextSafely,
  downloadVCardFile,
  getShareableCardUrl,
  openZaloSafely,
} from './config/profile';

export default function App() {
  const [vcfSaved, setVcfSaved] = useState(false);
  const [phoneCopied, setPhoneCopied] = useState(false);
  const [shareNote, setShareNote] = useState<string>('');
  const [zoomQROpen, setZoomQROpen] = useState(false);

  const showNotice = (message: string) => {
    setShareNote(message);
    window.setTimeout(() => {
      setShareNote((current) => (current === message ? '' : current));
    }, 2400);
  };

  const handleSaveVCard = () => {
    const ok = downloadVCardFile(PROFILE);
    if (ok) {
      setVcfSaved(true);
      showNotice(`Đã tải ${PROFILE.vcfFileName} về thiết bị.`);
      window.setTimeout(() => setVcfSaved(false), 2000);
    } else {
      showNotice('Không thể tạo file .vcf trên trình duyệt này.');
    }
  };

  const handleZaloClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    openZaloSafely(() => {
      showNotice('Đang chuyển sang Zalo web (zalo.me)…');
    });
  };

  const handleCopyPhone = async () => {
    const ok = await copyTextSafely(PROFILE.phoneRaw);
    if (ok) {
      setPhoneCopied(true);
      showNotice(`Đã sao chép số ${PROFILE.phoneDisplay}`);
      window.setTimeout(() => setPhoneCopied(false), 1800);
    }
  };

  const handleShareCard = async () => {
    const url = getShareableCardUrl();
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `Danh thiếp số — ${PROFILE.fullName}`,
          text: `${PROFILE.fullName} · ${PROFILE.title} · ${PROFILE.phoneDisplay}`,
          url,
        });
        return;
      } catch {
        // User cancelled or share blocked — fallback silently to copying link
      }
    }
    const ok = await copyTextSafely(url);
    if (ok) {
      showNotice('Đã sao chép liên kết danh thiếp để chia sẻ.');
    }
  };

  return (
    <div className="min-h-[100svh] flex flex-col">
      {/* Clean single-row top bar */}
      <header className="safe-top-pad sticky top-0 z-30 border-b border-[#e2bd73]/14 bg-[#0b111d]/82 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1160px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="font-display-serif gold-foil-text whitespace-nowrap shrink-0 text-[18px] font-bold tracking-[0.06em]"
          >
            {PROFILE.shortBrand}
          </a>

          <nav
            aria-label="Điều hướng nhanh"
            className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#b8c3d4]"
          >
            <a
              href="#card-section"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#e2bd73]"
            >
              Danh thiếp
            </a>
            <a
              href="#qr-studio"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#e2bd73]"
            >
              Mã QR
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallControl />
            <button
              type="button"
              onClick={() => void handleShareCard()}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#e2bd73]/28 bg-[#121c2e] px-3.5 text-[12px] font-medium text-[#f3efe6] transition-colors hover:border-[#e2bd73]/60 hover:text-[#e2bd73] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2bd73]"
              aria-label="Chia sẻ danh thiếp"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Chia sẻ</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        id="top"
        className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12"
      >
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-center lg:gap-10">
          {/* LEFT COLUMN: 3D Metallic Business Card & Core Actions */}
          <div
            id="card-section"
            className="space-y-5 lg:col-span-5"
          >
            <BusinessCard3D onOpenZoomQR={() => setZoomQROpen(true)} />

            {/* Primary Save Contact Action + Channel Buttons */}
            <div className="rounded-[24px] border border-[#e2bd73]/22 bg-[#10192a]/90 p-5 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.68)]">
              <button
                type="button"
                onClick={handleSaveVCard}
                className="gold-button-primary inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl px-5 text-[15px] font-bold tracking-[0.01em] transition-transform duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f8e5b2]"
              >
                {vcfSaved ? (
                  <>
                    <Check className="h-5 w-5" aria-hidden="true" />
                    <span>Đã tải danh bạ (.vcf)</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-5 w-5" aria-hidden="true" />
                    <span>Lưu danh bạ (.vcf)</span>
                  </>
                )}
              </button>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${PROFILE.phoneRaw}`}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#e2bd73]/30 bg-[#0b111d]/70 px-3 text-[14px] font-semibold text-[#f3efe6] transition-colors hover:border-[#e2bd73]/65 hover:bg-[#17233a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2bd73]"
                >
                  <Phone className="h-4 w-4 text-[#e2bd73]" aria-hidden="true" />
                  <span>Gọi điện</span>
                </a>

                <a
                  href={PROFILE.zaloWebLink}
                  onClick={handleZaloClick}
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#e2bd73]/30 bg-[#0b111d]/70 px-3 text-[14px] font-semibold text-[#f3efe6] transition-colors hover:border-[#e2bd73]/65 hover:bg-[#17233a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2bd73]"
                >
                  <MessageCircle
                    className="h-4 w-4 text-[#e2bd73]"
                    aria-hidden="true"
                  />
                  <span>Zalo</span>
                </a>

                <a
                  href={PROFILE.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#e2bd73]/30 bg-[#0b111d]/70 px-3 text-[14px] font-semibold text-[#f3efe6] transition-colors hover:border-[#e2bd73]/65 hover:bg-[#17233a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2bd73]"
                >
                  <Globe className="h-4 w-4 text-[#e2bd73]" aria-hidden="true" />
                  <span>Facebook</span>
                </a>

                <button
                  type="button"
                  onClick={() => void handleCopyPhone()}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#e2bd73]/24 bg-[#0b111d]/55 px-3 text-[14px] font-medium text-[#d4dce8] transition-colors hover:border-[#e2bd73]/55 hover:text-[#f3efe6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2bd73]"
                >
                  {phoneCopied ? (
                    <>
                      <Check
                        className="h-4 w-4 text-[#e2bd73]"
                        aria-hidden="true"
                      />
                      <span>Đã chép SĐT</span>
                    </>
                  ) : (
                    <>
                      <Copy
                        className="h-4 w-4 text-[#e2bd73]"
                        aria-hidden="true"
                      />
                      <span className="tabular-nums-clean">{PROFILE.phoneRaw}</span>
                    </>
                  )}
                </button>
              </div>

              {shareNote && (
                <p
                  role="status"
                  className="mt-3 rounded-xl border border-[#e2bd73]/25 bg-[#0b111d]/75 px-3 py-2 text-center text-[12px] text-[#f3e0b0]"
                >
                  {shareNote}
                </p>
              )}

              <p className="mt-4 border-t border-[#e2bd73]/14 pt-3.5 text-center text-[12px] leading-relaxed text-[#a7b3c6]">
                Trên Safari iPhone: bấm <strong className="text-[#e2bd73]">Chia sẻ</strong> →{' '}
                <strong className="text-[#e2bd73]">Thêm vào MH chính</strong> để ghim app
              </p>
            </div>
          </div>

          {/* RIGHT COLUMN: Dynamic QR Studio */}
          <div className="lg:col-span-7">
            <DynamicQRPanel
              externalZoomOpen={zoomQROpen}
              onExternalZoomClose={() => setZoomQROpen(false)}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-[#e2bd73]/12 py-5">
        <div className="mx-auto flex max-w-[1160px] flex-col items-center justify-between gap-2 px-4 text-center text-[12px] text-[#8e9ab0] sm:flex-row sm:px-6 lg:px-8">
          <span>
            {PROFILE.fullName} · {PROFILE.title}
          </span>
          <span>
            {PROFILE.phoneDisplay} · {PROFILE.shortBrand}
          </span>
        </div>
      </footer>
    </div>
  );
}
