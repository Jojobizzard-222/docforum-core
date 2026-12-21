import type { NotificationType } from './services';
import { config } from '../../config';
import { formatMessage, rawMessage, resolveLocale } from '../../i18n';

/** Notification copy is deliberately identifier-free: clinical context stays
 * behind the authenticated application, never in an inbox or lock screen.
 * Copy lives in the i18n catalogues under `notifications.<type>.*` so the
 * PHI check (scripts/check-notification-templates.mjs) scans every locale. */
export interface NotificationTemplate {
  subject: string;
  text: string;
  html: string;
}

/** Unknown or missing locales fall back to English, same as resolveLocale. */
export function templateFor(type: NotificationType, locale?: string | null): NotificationTemplate {
  const resolved = resolveLocale(locale);
  const link = config.appBaseUrl;
  return {
    subject: formatMessage(resolved, `notifications.${type}.subject`),
    text: formatMessage(resolved, `notifications.${type}.text`, { link }),
    // HTML markup is not an ICU message (`<` is syntax there), so fill the
    // link placeholder directly with the English-fallback raw catalogue value.
    html: rawMessage(resolved, `notifications.${type}.html`).replaceAll('{link}', link),
  };
}
