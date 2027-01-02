import { siteConfig } from '../config/site';

function isEditableTarget(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  return (el as HTMLElement).isContentEditable;
}

function initEmailCopy(): void {
  const link = document.querySelector<HTMLAnchorElement>('[data-copy-email]');
  const status = document.querySelector<HTMLElement>('[data-copy-status]');
  const fallback = document.querySelector<HTMLElement>('[data-copy-fallback]');
  if (!link || !status || !fallback) return;

  const address = link.getAttribute('href')?.match(/^mailto:([^?]+)(?:\?|$)/)?.[1];
  if (!address) return;

  const defaultLabel = link.textContent?.trim() || 'Email';
  let resetTimer: number | undefined;

  link.addEventListener('click', async (event) => {
    event.preventDefault();
    window.clearTimeout(resetTimer);

    try {
      await navigator.clipboard.writeText(address);
      fallback.hidden = true;
      link.textContent = 'Email copied';
      status.textContent = `${address} copied to clipboard.`;
      resetTimer = window.setTimeout(() => {
        link.textContent = defaultLabel;
        status.textContent = '';
      }, 1800);
    } catch {
      link.textContent = defaultLabel;
      fallback.hidden = false;
      status.textContent = 'Clipboard unavailable. A direct email link is available below the profile links.';
    }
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
    `\nGitHub: ${siteConfig.links.github}\nResume: ${siteConfig.links.resume}`
  );
}

initEmailCopy();
initAskShortcutStub();
logDevToolsGreeting();
