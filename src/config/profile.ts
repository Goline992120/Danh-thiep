export interface ProfileData {
  fullName: string;
  familyName: string;
  givenName: string;
  title: string;
  shortBrand: string;
  slogan: string;
  phoneRaw: string;
  phoneDisplay: string;
  zaloDeepLink: string;
  zaloWebLink: string;
  facebookUrl: string;
  vcfFileName: string;
}

export const PROFILE: ProfileData = {
  fullName: 'NGUYỄN PHI HÙNG',
  familyName: 'Nguyễn',
  givenName: 'Phi Hùng',
  title: 'FOUNDER & CEO',
  shortBrand: 'Card Hùng',
  slogan: 'Tự tin tiêu dùng • Giải pháp tài chính & Công nghệ thông minh',
  phoneRaw: '0839190963',
  phoneDisplay: '0839 190 963',
  zaloDeepLink: 'zalo://qr/p/0839190963',
  zaloWebLink: 'https://zalo.me/0839190963',
  facebookUrl: 'https://www.facebook.com/share/1ADS84d3nn/?mibextid=wwXIfr',
  vcfFileName: 'Nguyen-Phi-Hung.vcf',
};

export function buildVCardContent(profile: ProfileData = PROFILE): string {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N;CHARSET=UTF-8:${profile.familyName};${profile.givenName};;;`,
    `FN;CHARSET=UTF-8:${profile.fullName}`,
    `TITLE;CHARSET=UTF-8:${profile.title}`,
    `ORG;CHARSET=UTF-8:${profile.fullName}`,
    `TEL;TYPE=CELL,VOICE:${profile.phoneRaw}`,
    `URL:${profile.facebookUrl}`,
    `NOTE;CHARSET=UTF-8:${profile.slogan} | Zalo: ${profile.zaloWebLink}`,
    'END:VCARD',
  ];
  return lines.join('\r\n');
}

export function buildCompactVCard(profile: ProfileData = PROFILE): string {
  // Compact UTF-8 vCard payload optimized for crisp, fast phone-camera QR scanning
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${profile.familyName};${profile.givenName};;;`,
    `FN:${profile.fullName}`,
    `TITLE:${profile.title}`,
    `TEL;TYPE=CELL:${profile.phoneRaw}`,
    `URL:${profile.facebookUrl}`,
    `NOTE:${profile.slogan}`,
    'END:VCARD',
  ];
  return lines.join('\n');
}

export function downloadVCardFile(profile: ProfileData = PROFILE): boolean {
  try {
    const content = buildVCardContent(profile);
    const blob = new Blob([content], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = profile.vcfFileName;
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    window.setTimeout(() => {
      if (link.parentNode) {
        link.parentNode.removeChild(link);
      }
      URL.revokeObjectURL(url);
    }, 1500);
    return true;
  } catch {
    return false;
  }
}

export function isIOSDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  const touchPoints = navigator.maxTouchPoints || 0;
  return /iPhone|iPad|iPod/i.test(ua) || (platform === 'MacIntel' && touchPoints > 1);
}

let activeZaloTimer: number | null = null;

/**
 * Safely opens Zalo on iOS Safari via deep link (`zalo://qr/p/0839190963`),
 * falling back cleanly to `https://zalo.me/0839190963` after 700ms if the app
 * does not move the tab to background. Never throws or emits console errors.
 */
export function openZaloSafely(onFallback?: () => void): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  if (activeZaloTimer !== null) {
    window.clearTimeout(activeZaloTimer);
    activeZaloTimer = null;
  }

  if (!isIOSDevice()) {
    const anchor = document.createElement('a');
    anchor.href = PROFILE.zaloWebLink;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    window.setTimeout(() => {
      if (anchor.parentNode) {
        anchor.parentNode.removeChild(anchor);
      }
    }, 300);
    return;
  }

  let appOpened = false;

  const cleanup = () => {
    if (activeZaloTimer !== null) {
      window.clearTimeout(activeZaloTimer);
      activeZaloTimer = null;
    }
    document.removeEventListener('visibilitychange', handleLeave);
    window.removeEventListener('pagehide', handleLeave);
    window.removeEventListener('blur', handleLeave);
  };

  const handleLeave = () => {
    if (document.hidden || document.visibilityState === 'hidden') {
      appOpened = true;
      cleanup();
    }
  };

  document.addEventListener('visibilitychange', handleLeave);
  window.addEventListener('pagehide', handleLeave);
  window.addEventListener('blur', handleLeave);

  try {
    const anchor = document.createElement('a');
    anchor.href = PROFILE.zaloDeepLink;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    window.setTimeout(() => {
      if (anchor.parentNode) {
        anchor.parentNode.removeChild(anchor);
      }
    }, 200);
  } catch {
    // Ignore unsupported scheme error on restricted webviews
  }

  activeZaloTimer = window.setTimeout(() => {
    const shouldFallback = !appOpened && !document.hidden;
    cleanup();
    if (shouldFallback) {
      if (onFallback) {
        onFallback();
      }
      window.location.assign(PROFILE.zaloWebLink);
    }
  }, 700);
}

export async function copyTextSafely(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', 'true');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    if (ta.parentNode) {
      ta.parentNode.removeChild(ta);
    }
    return ok;
  } catch {
    return false;
  }
}

export function getShareableCardUrl(): string {
  if (typeof window === 'undefined') return PROFILE.facebookUrl;
  try {
    const url = new URL(window.location.href);
    url.hash = '';
    return url.toString();
  } catch {
    return PROFILE.facebookUrl;
  }
}
