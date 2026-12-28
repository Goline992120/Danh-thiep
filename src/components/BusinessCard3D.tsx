import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { RotateCw } from 'lucide-react';
import { PROFILE, buildCompactVCard } from '../config/profile';

interface BusinessCard3DProps {
  onOpenZoomQR: () => void;
}

export const BusinessCard3D: React.FC<BusinessCard3DProps> = ({ onOpenZoomQR }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50 });
  const [backQrUrl, setBackQrUrl] = useState<string>('');
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    let active = true;
    const payload = buildCompactVCard(PROFILE);
    QRCode.toDataURL(payload, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 320,
      color: {
        dark: '#0b111d',
        light: '#f7f3ea',
      },
    })
      .then((url) => {
        if (active) setBackQrUrl(url);
      })
      .catch(() => {
        if (active) setBackQrUrl('');
      });
    return () => {
      active = false;
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 9,
      ry: (x - 0.5) * 11,
      mx: Math.round(x * 100),
      my: Math.round(y * 100),
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, mx: 50, my: 50 });
  };

  const transformStyle = isFlipped
    ? `rotateY(180deg) rotateX(${tilt.rx * 0.4}deg) rotateY(${tilt.ry * 0.4}deg)`
    : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`;

  return (
    <div className="w-full">
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="card-perspective relative w-full select-none"
      >
        <div
          className="card-3d-inner relative w-full min-h-[252px] sm:min-h-[276px] md:aspect-[1.68/1]"
          style={{ transform: transformStyle }}
        >
          {/* FRONT FACE */}
          <div className="card-3d-face metallic-navy-card absolute inset-0 overflow-hidden rounded-[22px] border border-[#e2bd73]/40 shadow-[0_28px_65px_-18px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(248,229,178,0.28)]">
            {/* Interactive subtle sheen */}
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                background: `radial-gradient(360px circle at ${tilt.mx}% ${tilt.my}%, rgba(248,229,178,0.14), transparent 62%)`,
              }}
            />

            {/* Delicate engraved corner brackets */}
            <div className="pointer-events-none absolute inset-3 rounded-[16px] border border-[#e2bd73]/18" />
            <div className="pointer-events-none absolute top-3 left-3 h-4 w-4 border-t border-l border-[#e2bd73]/70 rounded-tl-[10px]" />
            <div className="pointer-events-none absolute top-3 right-3 h-4 w-4 border-t border-r border-[#e2bd73]/70 rounded-tr-[10px]" />
            <div className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-[#e2bd73]/70 rounded-bl-[10px]" />
            <div className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-[#e2bd73]/70 rounded-br-[10px]" />

            <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-7">
              {/* Top row: Monogram & Flip toggle */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src="./icon-180.png"
                    alt="Biểu tượng H — Nguyễn Phi Hùng"
                    width={46}
                    height={46}
                    className="h-11 w-11 shrink-0 rounded-xl border border-[#e2bd73]/35 shadow-[0_6px_18px_-6px_rgba(0,0,0,0.75)]"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-[0.22em] text-[#e2bd73]/90 uppercase">
                      {PROFILE.title}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#c7cfdc]">
                      Danh thiếp điện tử
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsFlipped(true)}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#e2bd73]/30 bg-[#0b111d]/55 px-3 py-1.5 text-[12px] font-medium text-[#e2bd73] transition-colors hover:border-[#e2bd73]/60 hover:bg-[#e2bd73]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2bd73]"
                  aria-label="Lật thẻ xem mã QR"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Xem QR</span>
                </button>
              </div>

              {/* Center identity */}
              <div className="my-4 sm:my-0">
                <h1 className="font-display-serif gold-foil-text text-[clamp(1.65rem,5.2vw,2.35rem)] font-bold leading-[1.12] tracking-[0.06em] [text-wrap:balance]">
                  {PROFILE.fullName}
                </h1>
                <div className="mt-2.5 h-[1px] w-20 bg-gradient-to-r from-[#e2bd73]/85 via-[#f6e1ad]/50 to-transparent" />
                <p className="mt-2.5 max-w-[38ch] text-[13px] leading-[1.52] text-[#d6dce6] sm:text-[14px]">
                  {PROFILE.slogan}
                </p>
              </div>

              {/* Bottom contact bar */}
              <div className="flex flex-wrap items-end justify-between gap-3 border-t border-[#e2bd73]/18 pt-3.5">
                <div>
                  <span className="block text-[11px] tracking-[0.12em] text-[#9aa6ba]">
                    Điện thoại & Zalo
                  </span>
                  <span className="tabular-nums-clean mt-0.5 block text-[15px] font-semibold tracking-[0.05em] text-[#f3efe6]">
                    {PROFILE.phoneDisplay}
                  </span>
                </div>
                <span className="text-[11px] tracking-[0.08em] text-[#e2bd73]/85">
                  Chạm nút bên dưới để kết nối
                </span>
              </div>
            </div>
          </div>

          {/* BACK FACE */}
          <div className="card-3d-face card-3d-back metallic-navy-card absolute inset-0 overflow-hidden rounded-[22px] border border-[#e2bd73]/40 shadow-[0_28px_65px_-18px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(248,229,178,0.28)]">
            <div className="pointer-events-none absolute inset-3 rounded-[16px] border border-[#e2bd73]/18" />

            <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-display-serif text-[16px] font-semibold tracking-[0.08em] text-[#e2bd73]">
                    {PROFILE.fullName}
                  </p>
                  <p className="text-[12px] text-[#aeb8c9]">
                    Quét bằng camera để lưu danh bạ
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFlipped(false)}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#e2bd73]/30 bg-[#0b111d]/55 px-3 py-1.5 text-[12px] font-medium text-[#e2bd73] transition-colors hover:border-[#e2bd73]/60 hover:bg-[#e2bd73]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2bd73]"
                  aria-label="Lật lại mặt trước"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Mặt trước</span>
                </button>
              </div>

              <div className="flex items-center justify-center gap-5 py-1">
                <button
                  type="button"
                  onClick={onOpenZoomQR}
                  className="group relative shrink-0 rounded-2xl border border-[#e2bd73]/45 bg-[#f7f3ea] p-2.5 shadow-[0_14px_30px_-10px_rgba(0,0,0,0.65)] transition-transform duration-200 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2bd73]"
                  aria-label="Phóng to mã QR để quét dễ hơn"
                >
                  {backQrUrl ? (
                    <img
                      src={backQrUrl}
                      alt="Mã QR lưu danh bạ Nguyễn Phi Hùng"
                      width={128}
                      height={128}
                      className="h-[116px] w-[116px] sm:h-[130px] sm:w-[130px] rounded-lg block"
                    />
                  ) : (
                    <div className="flex h-[116px] w-[116px] items-center justify-center text-[11px] text-[#0b111d]">
                      Đang tạo QR…
                    </div>
                  )}
                </button>

                <div className="hidden sm:block max-w-[190px] space-y-1.5 text-left">
                  <p className="text-[13px] font-semibold text-[#f3efe6]">
                    vCard 3.0 tự động
                  </p>
                  <p className="text-[12px] leading-relaxed text-[#b9c3d4]">
                    Chứa họ tên, chức danh, số điện thoại và liên kết Facebook cá nhân.
                  </p>
                  <p className="tabular-nums-clean pt-1 text-[13px] font-medium text-[#e2bd73]">
                    {PROFILE.phoneDisplay}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#e2bd73]/18 pt-2.5 text-[11px] text-[#aeb8c9]">
                <span>{PROFILE.title}</span>
                <button
                  type="button"
                  onClick={onOpenZoomQR}
                  className="font-medium text-[#e2bd73] underline-offset-4 hover:underline"
                >
                  Phóng to mã QR
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
