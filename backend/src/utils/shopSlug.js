import { randomBytes } from 'node:crypto';

export function createShopSlug(businessName) {
  const namePart = businessName
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);

  return `${namePart || 'business'}-${randomBytes(4).toString('hex')}`;
}
