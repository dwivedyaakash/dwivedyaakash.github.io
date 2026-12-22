import { siteConfig } from '../config/site';

type ThemeName = 'paper' | 'night';

function isEditableTarget(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  return (el as HTMLElement).isContentEditable;
}

function getCurrentTheme(): ThemeName {
  return document.documentElement.dataset.theme === 'night' ? 'night' : 'paper';
}

function applyThemeChoice(theme: ThemeName): void {
  document.documentElement.dataset.theme = theme;
  try {
    window.localStorage.setItem('theme', theme);
  } catch {
    // Session-only fallback when localStorage is blocked
  }

  const toggleBtns = document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]');
  const isNight = theme === 'night';
  toggleBtns.forEach((toggleBtn) => {
    toggleBtn.setAttribute('aria-pressed', String(isNight));
    toggleBtn.setAttribute(
      'aria-label',
      isNight ? 'Switch to paper light theme' : 'Switch to night dark theme'
    );
  });
}

function initThemeToggle(): void {
  applyThemeChoice(getCurrentTheme());
  const toggleBtns = document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]');
  toggleBtns.forEach((toggleBtn) => {
    toggleBtn.addEventListener('click', () => {
      const next: ThemeName = getCurrentTheme() === 'night' ? 'paper' : 'night';
      applyThemeChoice(next);
    });
  });
}

function initEmailCopy(): void {
  const emailLinks = document.querySelectorAll<HTMLAnchorElement>('[data-copy-email]');
  const statusEls = document.querySelectorAll<HTMLElement>('[data-copy-status]');

  emailLinks.forEach((emailLink) => {
    const href = emailLink.getAttribute('href') ?? '';
    if (!href.startsWith('mailto:')) return;

    const address = href.slice('mailto:'.length).split('?')[0]?.trim() ?? '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return;

    const feedbackTarget =
      emailLink.querySelector<HTMLElement>('[data-copy-label]') ?? emailLink;
    const defaultLabel = feedbackTarget.textContent?.trim() || 'Email';
    let resetTimer: number | undefined;

    emailLink.addEventListener('click', (e: MouseEvent) => {
      if (!navigator.clipboard?.writeText) return;
      e.preventDefault();

      navigator.clipboard
        .writeText(address)
        .then(() => {
          if (resetTimer !== undefined) {
            window.clearTimeout(resetTimer);
          }
          feedbackTarget.textContent = 'copied ✓';
          feedbackTarget.classList.add('!text-[var(--mint)]');
          if (feedbackTarget === emailLink) {
            emailLink.classList.add('decoration-[var(--mint)]');
          }
          statusEls.forEach((el) => {
            el.textContent = `${address} copied to clipboard.`;
          });

          resetTimer = window.setTimeout(() => {
            feedbackTarget.textContent = defaultLabel;
            feedbackTarget.classList.remove('!text-[var(--mint)]');
            if (feedbackTarget === emailLink) {
              emailLink.classList.remove('decoration-[var(--mint)]');
            }
            statusEls.forEach((el) => {
              el.textContent = '';
            });
            resetTimer = undefined;
          }, 1800);
        })
        .catch(() => {
          window.location.href = href;
        });
    });
  });
}

function initAskShortcutStub(): void {
  document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (isEditableTarget(document.activeElement)) return;
    const askInput = document.querySelector<HTMLInputElement>('[data-ask-input]');
    if (!askInput) return;
    e.preventDefault();
    askInput.focus();
  });
}

function logDevToolsGreeting(): void {
  console.log(
    `%c ${siteConfig.name} — ${siteConfig.role} `,
    'background:#1F2328;color:#FAF8F4;padding:3px 6px;font-family:monospace;font-weight:600;',
    `\nGitHub: ${siteConfig.links.github}\nResume: ${siteConfig.links.resume}\nLinks:  ${siteConfig.canonicalUrl}links`
  );
}

initThemeToggle();
initEmailCopy();
initAskShortcutStub();
logDevToolsGreeting();
