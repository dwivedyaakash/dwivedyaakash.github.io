import emailjs from '@emailjs/browser';

const DEFAULT_BTN_LABEL = 'Send message ↗';
const SENDING_BTN_LABEL = 'Sending...';
const SUCCESS_RESET_MS = 6000;

function initContactForm(): void {
  const form = document.querySelector<HTMLFormElement>('#contact-form');
  const submitBtn = form?.querySelector<HTMLButtonElement>('#contact-submit');
  const statusEl = document.querySelector<HTMLElement>('#contact-status');
  if (!form || !submitBtn || !statusEl) return;

  const fallbackEmail = form.dataset.fallbackEmail ?? '';
  const serviceId = (import.meta.env.PUBLIC_EMAILJS_SERVICE_ID ?? '').trim();
  const templateId = (import.meta.env.PUBLIC_EMAILJS_TEMPLATE_ID ?? '').trim();
  const publicKey = (import.meta.env.PUBLIC_EMAILJS_PUBLIC_KEY ?? '').trim();

  let successTimer: number | undefined;

  const clearTimer = () => {
    if (successTimer !== undefined) {
      window.clearTimeout(successTimer);
      successTimer = undefined;
    }
  };

  const setStatusIdle = () => {
    clearTimer();
    statusEl.className = 'font-mono text-xs text-[var(--muted)]';
    statusEl.textContent = '';
  };

  const setStatusSuccess = () => {
    clearTimer();
    statusEl.className = 'font-mono text-xs text-[var(--mint)]';
    statusEl.textContent = '✓ message sent';
    successTimer = window.setTimeout(setStatusIdle, SUCCESS_RESET_MS);
  };

  const setStatusError = () => {
    clearTimer();
    statusEl.className = 'font-mono text-xs text-[var(--tangerine-pill)]';
    statusEl.textContent = '';

    const prefix = document.createTextNode('× failed to send — ');
    statusEl.appendChild(prefix);

    if (fallbackEmail) {
      const address = fallbackEmail.startsWith('mailto:')
        ? fallbackEmail.slice('mailto:'.length).split('?')[0]?.trim() ?? ''
        : '';
      const link = document.createElement('a');
      link.href = fallbackEmail;
      link.textContent = 'email directly';
      link.className =
        'underline decoration-[var(--tangerine-pill)] underline-offset-4 hover:text-[var(--blue)] hover:decoration-[var(--blue)]';

      if (address && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
        let copyTimer: number | undefined;
        link.addEventListener('click', (e: MouseEvent) => {
          if (!navigator.clipboard?.writeText) return;
          e.preventDefault();

          navigator.clipboard
            .writeText(address)
            .then(() => {
              if (copyTimer !== undefined) {
                window.clearTimeout(copyTimer);
              }
              link.textContent = 'copied ✓';
              link.className =
                'text-[var(--mint)] underline decoration-[var(--mint)] underline-offset-4';
              copyTimer = window.setTimeout(() => {
                link.textContent = 'email directly';
                link.className =
                  'underline decoration-[var(--tangerine-pill)] underline-offset-4 hover:text-[var(--blue)] hover:decoration-[var(--blue)]';
                copyTimer = undefined;
              }, 1800);
            })
            .catch(() => {
              window.location.href = fallbackEmail;
            });
        });
      }

      statusEl.appendChild(link);
    } else {
      statusEl.appendChild(document.createTextNode('email directly'));
    }
  };

  form.addEventListener('input', () => {
    if (statusEl.textContent === '✓ message sent') {
      setStatusIdle();
    }
  });

  form.addEventListener('submit', async (e: SubmitEvent) => {
    e.preventDefault();
    if (submitBtn.disabled) return;

    const honeypot = form.querySelector<HTMLInputElement>('input[name="company_website"]');
    if (honeypot && honeypot.value.trim().length > 0) {
      form.reset();
      setStatusSuccess();
      return;
    }

    if (!serviceId || !templateId || !publicKey) {
      setStatusError();
      return;
    }

    clearTimer();
    submitBtn.disabled = true;
    submitBtn.textContent = SENDING_BTN_LABEL;
    statusEl.className = 'font-mono text-xs text-[var(--muted)]';
    statusEl.textContent = 'Sending message…';

    try {
      await emailjs.sendForm(serviceId, templateId, form, { publicKey });
      form.reset();
      setStatusSuccess();
    } catch {
      setStatusError();
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = DEFAULT_BTN_LABEL;
    }
  });

  submitBtn.disabled = false;
}

initContactForm();
