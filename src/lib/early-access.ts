import { site } from '../content/site';

/** The name of the checkbox bots tick and people never see, same as /contact. Web3Forms drops those. */
export const HONEYPOT = 'botcheck';

/**
 * The hidden fields the app's early-access form sends to Web3Forms, alongside the email.
 * `redirect` is where Web3Forms sends people when JavaScript is off.
 */
export function earlyAccessFields(redirect: string): { name: string; value: string }[] {
  return [
    { name: 'access_key', value: site.contact.formKey },
    { name: 'subject', value: site.tools.earlyAccess.subject },
    { name: 'from_name', value: 'Garden Within' },
    { name: 'redirect', value: redirect },
  ];
}
