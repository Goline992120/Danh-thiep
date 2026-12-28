import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, Maximize2, X } from 'lucide-react';
import {
  PROFILE,
  buildCompactVCard,
  copyTextSafely,
  getShareableCardUrl,
} from '../config/profile';

type QRMode = 'vcard' | 'zalo' | 'tel' | 'facebook' | 'url';
type QRPalette = 'ivory' | 'gold-dark';

interface QROption {
  id: QRMode;
  label: string;
  heading: string;
  description: string;
  fileSuffix: string;
}

const QR_OPTIONS: QROption[] = [
  {
    id: 'vcard',
    label: 'Danh bạ',
    heading: 'Lưu nhanh vào danh bạ điện thoại',
    description: 'Mở camera iPhone hoặc Android quét mã để tự động điền tên, chức danh, SĐT và Facebook.',
    fileSuffix: 'vcard',
  },
  {
    id: 'zalo',
    label: 'Zalo',
    heading: 'Kết bạn & nhắn tin Zalo',
    description: 'Mở thẳng tài khoản Zalo của Nguyễn Phi Hùng (0839 190 963).',
    fileSuffix: 'zalo',
  },
  {
    id: 'tel',
    label: 'Gọi điện',
    heading: 'Gọi trực tiếp qua điện thoại',
    description: 'Chạm thông báo sau khi quét để thực hiện cuộc gọi tới 0839 190 963.',
    fileSuffix: 'call',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    heading: 'Mở trang Facebook cá nhân',
    description: 'Điều hướng trực tiếp tới trang Facebook chính thức của Nguyễn Phi Hùng.',
    fileSuffix: 'facebook',
  },
  {
    id: 'url',
    label: 'Thẻ số',
    heading: 'Chia sẻ liên kết danh thiếp số',
    description: 'Mở ngay trang danh thiếp điện tử này trên thiết bị của người quét.',
    fileSuffix: 'card',
  },
];

interface DynamicQRPanelProps {
  externalZoomOpen?: boolean;
  onExternalZoomClose?: () => void;
}

export const DynamicQRPanel: React.FC<DynamicQRPanelProps> = ({
  externalZoomOpen = false,
  onExternalZoomClose,
}) => {
  const [mode, setMode] = useState<QRMode>('vcard');
  const [palette, setPalette] = useState<QRPalette>('ivory');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const isModalOpen = zoomOpen || externalZoomOpen;

  const activeOption = useMemo(
    () => QR_OPTIONS.find((item) => item.id === mode) ?? QR_OPTIONS[0],
    [mode]
  );

  const payload = useMemo(() => {
    switch (mode) {
      case 'vcard':
        return buildCompactVCard(PROFILE);
      case 'zalo':
        return PROFILE.zaloWebLink;
      case 'tel':
        return `tel:${PROFILE.phoneRaw}`;
      case 'facebook':
        return PROFILE.facebookUrl;
      case 'url':
        return getShareableCardUrl();
      default:
        return buildCompactVCard(PROFILE);
    }
  }, [mode]);

  const payloadPreview = useMemo(() => {
    if (mode === 'vcard') {
      return `${PROFILE.fullName} · ${PROFILE.title} · ${PROFILE.phoneDisplay}`;
    }
    return payload;
  }, [mode, payload]);

  useEffect(() => {
    let active = true;
    const colors =
      palette === 'ivory'
        ? { dark: '#0b111d', light: '#f7f3ea' }
        : { dark: '#e2bd73', light: '#0f1727' };

    QRCode.toDataURL(payload, {
      errorCorrectionLevel: mode === 'vcard' ? 'M' : 'H',
      margin: 2,
      width: 640,
      color: colors,
    })
      .then((url) => {
        if (active) {
          setQrDataUrl(url);
          setErrorMsg('');
        }
      })
      .catch(() => {
        if (active) {
          setErrorMsg('Không thể tạo mã QR lúc này. Vui lòng thử lại.');
        }
      });

    return () => {
      active = false;
    };
  }, [payload, palette, mode]);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomOpen(false);
        if (onExternalZoomClose) onExternalZoomClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen, onExternalZoomClose]);

  const closeModal = () => {
    setZoomOpen(false);
    if (onExternalZoomClose) onExternalZoomClose();
  };

  const handleCopy = async () => {
    const ok = await copyTextSafely(payload);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownloadQRCard = () => {
    if (!qrDataUrl) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 900;
      canvas.height = 1120;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Deep matte navy background
      const bg = ctx.createLinearGradient(0, 0, 900, 1120);
      bg.addColorStop(0, '#142034');
      bg.addColorStop(0.5, '#0e1625');
      bg.addColorStop(1, '#0b111d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 900, 1120);

      // Gold double border
      ctx.strokeStyle = 'rgba(226, 189, 115, 0.55)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(42, 42, 816, 1036, 40);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(226, 189, 115, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(62, 62, 776, 996, 28);
      ctx.stroke();

      // Header text
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e2bd73';
      ctx.font = '700 44px Georgia, serif';
      ctx.fillText(PROFILE.fullName, 450, 152);

      ctx.fillStyle = '#c8d1df';
      ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText(`${PROFILE.title}  •  ${PROFILE.phoneDisplay}`, 450, 198);

      // QR frame
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = palette === 'ivory' ? '#f7f3ea' : '#0f1727';
        ctx.beginPath();
        ctx.roundRect(160, 250, 580, 580, 32);
        ctx.fill();
        ctx.strokeStyle = '#e2bd73';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.drawImage(img, 196, 286, 508, 508);

        ctx.fillStyle = '#e2bd73';
        ctx.font = '600 28px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText(activeOption.heading, 450, 916);

        ctx.fillStyle = '#a4b0c4';
        ctx.font = '400 21px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText('Mở camera điện thoại và hướng vào mã QR', 450, 964);

        ctx.fillStyle = '#e2bd73';
        ctx.font = '500 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText('Tự tin tiêu dùng • Giải pháp tài chính & Công nghệ thông minh', 450, 1020);

        canvas.toBlob((blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `QR-Nguyen-Phi-Hung-${activeOption.fileSuffix}.png`;
          link.style.display = 'none';
          document.body.appendChild(link);
          link.click();
          window.setTimeout(() => {
            if (link.parentNode) link.parentNode.removeChild(link);
            URL.revokeObjectURL(url);
          }, 1500);
          setDownloaded(true);
          window.setTimeout(() => setDownloaded(false), 1800);
        }, 'image/png');
      };
      img.src = qrDataUrl;
    } catch {
      setErrorMsg('Trình duyệt không hỗ trợ tải ảnh PNG lúc này.');
    }
  };

  return (
    <>
      <section
        id="qr-studio"
        aria-labelledby="qr-studio-title"
        className="rounded-[24px] border border-[#e2bd73]/24 bg-[#10192a]/92 p-5 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.68)] sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2
              id="qr-studio-title"
              className="font-display-serif text-[20px] font-semibold tracking-[0.02em] text-[#f3efe6] sm:text-[22px]"
            >
              Mã QR Động Chia Sẻ Nhanh
            </h2>
            <p className="mt-1 text-[13px] text-[#a9b5c7]">
              Chọn mục đích bên dưới, mã QR tự cập nhật ngay lập tức.
            </p>
          </div>

          <div
            role="group"
            aria-label="Màu nền mã QR"
            className="inline-flex rounded-xl border border-[#e2bd73]/22 bg-[#0b111d]/80 p-1"
          >
            <button
              type="button"
              onClick={() => setPalette('ivory')}
              className={`min-h-[34px] whitespace-nowrap rounded-lg px-2.5 text-[12px] font-medium transition-colors ${
                palette === 'ivory'
                  ? 'bg-[#f7f3ea] text-[#0b111d]'
                  : 'text-[#aeb8c9] hover:text-[#f3efe6]'
              }`}
            >
              Nền sáng
            </button>
            <button
              type="button"
              onClick={() => setPalette('gold-dark')}
              className={`min-h-[34px] whitespace-nowrap rounded-lg px-2.5 text-[12px] font-medium transition-colors ${
                palette === 'gold-dark'
                  ? 'bg-[#e2bd73] text-[#0b111d]'
                  : 'text-[#aeb8c9] hover:text-[#f3efe6]'
              }`}
            >
              Vàng đồng
            </button>
          </div>
        </div>

        {/* Mode selector */}
        <div
          role="tablist"
          aria-label="Chọn nội dung mã QR"
          className="mt-4 flex flex-wrap gap-1.5 rounded-2xl border border-[#e2bd73]/16 bg-[#0b111d]/70 p-1.5"
        >
          {QR_OPTIONS.map((item) => {
            const active = item.id === mode;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setMode(item.id)}
                className={`min-h-[38px] flex-1 whitespace-nowrap rounded-xl px-3 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2bd73] ${
                  active
                    ? 'bg-[#e2bd73] text-[#0b111d] shadow-[0_6px_16px_-8px_rgba(226,189,115,0.65)]'
                    : 'text-[#b7c2d3] hover:bg-[#16233a] hover:text-[#f3efe6]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* QR Display + Details */}
        <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-center">
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className={`block rounded-2xl border p-3 transition-transform duration-200 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2bd73] ${
                palette === 'ivory'
                  ? 'border-[#e2bd73]/40 bg-[#f7f3ea]'
                  : 'border-[#e2bd73]/55 bg-[#0f1727]'
              }`}
              aria-label="Phóng to mã QR"
            >
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`Mã QR ${activeOption.label} — Nguyễn Phi Hùng`}
                  width={184}
                  height={184}
                  className="block h-[184px] w-[184px] rounded-lg"
                />
              ) : (
                <div className="flex h-[184px] w-[184px] items-center justify-center text-[13px] text-[#8d9ab0]">
                  {errorMsg || 'Đang tạo mã QR…'}
                </div>
              )}
            </button>
          </div>

          <div className="flex w-full min-w-0 flex-1 flex-col justify-between text-center sm:text-left">
            <div>
              <h3 className="text-[16px] font-semibold text-[#f3efe6]">
                {activeOption.heading}
              </h3>
              <p className="mt-1.5 text-[13px] leading-[1.6] text-[#b4bfd1]">
                {activeOption.description}
              </p>
              <p className="mt-3 truncate rounded-xl border border-[#e2bd73]/16 bg-[#0b111d]/75 px-3 py-2 text-[12px] text-[#e2bd73]/95 tabular-nums-clean">
                {payloadPreview}
              </p>
            </div>

            {errorMsg && (
              <p className="mt-2 text-[12px] text-[#f0a8a8]" role="alert">
                {errorMsg}
              </p>
            )}

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
              <button
                type="button"
                onClick={handleDownloadQRCard}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#e2bd73]/40 bg-[#e2bd73]/12 px-4 text-[13px] font-semibold text-[#f3e0b0] transition-colors hover:bg-[#e2bd73]/22 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2bd73]"
              >
                {downloaded ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Đã tải QR</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Tải ảnh QR</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#e2bd73]/24 bg-[#0b111d]/65 px-4 text-[13px] font-medium text-[#d8e0ec] transition-colors hover:border-[#e2bd73]/48 hover:text-[#f3efe6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2bd73]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#e2bd73]" aria-hidden="true" />
                    <span>Đã sao chép</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Sao chép</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="col-span-2 inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#e2bd73]/20 bg-transparent px-3.5 text-[13px] font-medium text-[#e2bd73] transition-colors hover:bg-[#e2bd73]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2bd73] sm:col-span-1"
              >
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
                <span>Phóng to</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Fullscreen Scan Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mã QR phóng to để quét"
          onClick={closeModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060a12]/88 p-5 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[380px] rounded-[26px] border border-[#e2bd73]/40 bg-[#10192a] p-6 text-center shadow-[0_32px_80px_-20px_rgba(0,0,0,0.85)]"
          >
            <div className="flex items-start justify-between gap-3 text-left">
              <div>
                <p className="font-display-serif text-[19px] font-bold text-[#e2bd73]">
                  {PROFILE.fullName}
                </p>
                <p className="text-[12px] text-[#aeb8c9]">
                  {activeOption.heading}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e2bd73]/25 bg-[#0b111d]/70 text-[#e2bd73] hover:bg-[#e2bd73]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2bd73]"
                aria-label="Đóng mã QR phóng to"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mx-auto mt-5 w-fit rounded-2xl border border-[#e2bd73]/45 bg-[#f7f3ea] p-4">
              {qrDataUrl && (
                <img
                  src={qrDataUrl}
                  alt="Mã QR phóng to"
                  width={260}
                  height={260}
                  className="block h-[240px] w-[240px] sm:h-[264px] sm:w-[264px]"
                />
              )}
            </div>

            <p className="mt-4 text-[13px] text-[#c7d0df]">
              Đưa camera điện thoại vào mã QR để quét nhanh.
            </p>
            <p className="tabular-nums-clean mt-1 text-[14px] font-semibold text-[#e2bd73]">
              {PROFILE.phoneDisplay}
            </p>
          </div>
        </div>
      )}
    </>
  );
};
