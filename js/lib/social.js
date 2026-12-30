// Terraviva social media + contact buttons. Change a link here and it updates on every page.
import { html, raw } from './util.js';
import { tr } from './i18n.js';

export const SOCIAL = [
  { key: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/terraviva-non-profit-organization-b99012372' },
  { key: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@TerravivaNonProfitOrganization' },
  { key: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61587347897734' },
  { key: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/terraviva202412' },
  { key: 'whatsapp', label: 'WhatsApp', href: 'https://wa.me/255744211545' },
  { key: 'email', label: 'Email', href: 'mailto:terraviva.org.est2024@gmail.com' },
];

const G = {
  linkedin: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" focusable="false"><rect x="4.5" y="9" width="3.2" height="10.5" rx=".4"/><circle cx="6.1" cy="5.6" r="1.9"/><path d="M10.2 9h3v1.5c.5-.9 1.7-1.7 3.2-1.7 3.2 0 3.8 2.1 3.8 4.8v5.9h-3.2v-5.2c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8v5.3h-3.2z"/></svg>',
  youtube: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" focusable="false"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8z"/><path class="yt-play" d="M10 15.2V8.8l5.5 3.2z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" focusable="false"><path d="M13.6 21v-8h2.7l.4-3.2h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.7V3.5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.3H7.8V13h2.7v8z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/></svg>',
  whatsapp: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2z"/><path d="M9 8.4c.3 2.7 3 5.4 5.8 5.7l1.2-1.3-2-1-.9.8c-.9-.4-1.8-1.3-2.2-2.2l.8-.9-1-2z" fill="currentColor" stroke="none"/></svg>',
  email: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5.5" width="18" height="13" rx="2.2"/><path d="M3.8 7.3 12 13l8.2-5.7"/></svg>',
};

/** socialLinks({ labels:true, title:'...' }) -> safe HTML block of round (or labelled) buttons. */
export function socialLinks({ labels = false, title = '' } = {}) {
  const sr = tr('opens in a new tab', 'hufunguka kwenye ukurasa mpya');
  return html`<nav class="social ${labels ? 'social-labels' : ''}" aria-label="${tr('Terraviva social media and contact', 'Mitandao ya kijamii na mawasiliano ya Terraviva')}">
    ${title ? html`<span class="social-title">${title}</span>` : ''}
    <div class="social-row">
      ${SOCIAL.map((s) => {
        const ext = s.href.startsWith('http');
        return html`<a class="social-btn ${s.key}" href="${s.href}" title="${s.label}" aria-label="${s.label}${ext ? ' (' + sr + ')' : ''}" ${raw(ext ? 'target="_blank" rel="noopener noreferrer"' : '')}>${raw(G[s.key])}${labels ? html`<span>${s.label}</span>` : ''}</a>`;
      })}
    </div>
  </nav>`;
}
