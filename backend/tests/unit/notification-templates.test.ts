import { describe, it, expect } from 'vitest';
import type { NotificationType } from '../../src/modules/notifications/services';
import { templateFor } from '../../src/modules/notifications/templates';
import type { Locale } from '../../src/i18n';

describe('notification templates', () => {
  const types: NotificationType[] = [
    'booking_confirmed',
    'new_booking',
    'referral_created',
    'referral_updated',
    'order_ready',
    'results_available',
    'lab_result_abnormal',
    'payment_refunded',
  ] as const;

  const signInLink: Record<Locale, string> = {
    en: 'Sign in to view details',
    fr: 'Connectez-vous pour voir les détails',
  };

  for (const locale of ['en', 'fr'] as const) {
    it(`every notification type renders a document with lang="${locale}"`, () => {
      for (const type of types) {
        const { html } = templateFor(type, locale);
        expect(html).toMatch(new RegExp(`<html lang="${locale}"`));
      }
    });

    it(`every notification type renders a subject in ${locale}`, () => {
      for (const type of types) {
        const { subject } = templateFor(type, locale);
        expect(subject.length).toBeGreaterThan(0);
        expect(subject).not.toContain(`notifications.${type}.subject`);
      }
    });

    it(`every notification type HTML and text bodies contain the ${locale} sign-in link`, () => {
      for (const type of types) {
        const { html, text } = templateFor(type, locale);
        expect(html).toContain(signInLink[locale]);
        expect(text).toContain(signInLink[locale]);
      }
    });

    it(`every notification type resolves the {link} placeholder in ${locale}`, () => {
      for (const type of types) {
        const { html, text } = templateFor(type, locale);
        expect(html).not.toContain('{link}');
        expect(text).not.toContain('{link}');
      }
    });
  }

  it('renders French copy for a French locale', () => {
    expect(templateFor('booking_confirmed', 'fr').text).toContain('Votre rendez-vous DocForum');
  });

  it('falls back to English for an unknown locale', () => {
    for (const type of types) {
      expect(templateFor(type, 'de')).toEqual(templateFor(type, 'en'));
      expect(templateFor(type, 'zz-ZZ')).toEqual(templateFor(type, 'en'));
      expect(templateFor(type, undefined)).toEqual(templateFor(type, 'en'));
    }
  });
});
