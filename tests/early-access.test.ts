import { describe, expect, test } from 'vitest';
import { HONEYPOT, earlyAccessFields } from '../src/lib/early-access';
import { site } from '../src/content/site';

const fields = Object.fromEntries(earlyAccessFields('https://gardenwithin.ca/tools/thanks').map((f) => [f.name, f.value]));

describe('earlyAccessFields (the hidden fields the app sign-up sends)', () => {
  test('has the subject that tells sign-ups apart from contact messages', () => {
    expect(fields.subject).toBe('Early access: Garden Within app');
  });

  test('uses the contact form’s Web3Forms key', () => {
    expect(fields.access_key).toBe(site.contact.formKey);
  });

  test('sends people to the thank-you page when JavaScript is off', () => {
    expect(fields.redirect).toBe('https://gardenwithin.ca/tools/thanks');
  });

  test('uses the same botcheck honeypot as /contact', () => {
    expect(HONEYPOT).toBe('botcheck');
  });

  test('asks for no name', () => {
    expect(Object.keys(fields)).not.toContain('name');
  });
});
