import assert from 'node:assert/strict';
import test from 'node:test';
import FeedbackLog from '../src/models/FeedbackLog.js';
import Shop from '../src/models/shop.js';
import User from '../src/models/User.js';
import { draftSchema } from '../src/controllers/reviewController.js';
import { createReviewDrafts, getAllowedExperienceTags } from '../src/services/aiService.js';
import { createShopSchema, updateShopSchema } from '../src/validators/shop.js';

test('local drafts create three alternatives grounded in customer-selected experience tags', async () => {
  const result = await createReviewDrafts({
    shop: { businessName: 'Sharma Bakery', primaryCategory: 'Bakery', city: 'Lucknow' },
    selectedTags: ['लंबा इंतज़ार', 'सुधार की गुंजाइश'],
    useAi: false
  });

  assert.equal(result.source, 'local');
  assert.equal(result.drafts.length, 3);
  for (const draft of result.drafts) {
    assert.ok(draft.includes('लंबा इंतज़ार'));
    assert.ok(draft.includes('सुधार की गुंजाइश'));
  }
});

test('local drafts do not generate praise for critical experience tags', async () => {
  const result = await createReviewDrafts({
    shop: { businessName: 'Sharma Bakery', primaryCategory: 'Bakery', city: 'Lucknow' },
    selectedTags: ['Long wait'],
    useAi: false
  });

  assert.equal(result.drafts.length, 3);
  assert.ok(result.drafts.every((draft) => !draft.includes('appreciated')));
  assert.ok(result.drafts.every((draft) => !draft.includes('positive impression')));
});

test('review generation accepts omitted tags and defaults to AI', () => {
  const input = draftSchema.parse({ slug: 'sharma-bakery' });
  assert.deepEqual(input.selectedTags, []);
  assert.equal(input.useAi, true);
});

test('public tag options include positive and critical tags in English and Hindi', () => {
  const options = getAllowedExperienceTags(['Fresh bread']);
  assert.ok(options.includes('Good quality'));
  assert.ok(options.includes('Long wait'));
  assert.ok(options.includes('लंबा इंतज़ार'));
  assert.ok(options.includes('सुधार की गुंजाइश'));
  assert.ok(options.includes('Fresh bread'));
});

test('an active shop requires an official Google review URL', () => {
  assert.throws(() => createShopSchema.parse({
    businessName: 'Sharma Bakery',
    primaryCategory: 'Bakery',
    city: 'Lucknow',
    active: true
  }));
});

test('shop validation accepts official Google review URLs and normalizes keywords', () => {
  const shop = createShopSchema.parse({
    businessName: 'Sharma Bakery',
    primaryCategory: 'Bakery',
    city: 'Lucknow',
    googleReviewUrl: 'https://g.page/r/example/review',
    keywords: [' Fresh bread ', 'Friendly staff'],
    active: true
  });

  assert.deepEqual(shop.keywords, ['Fresh bread', 'Friendly staff']);
});

test('shop validation rejects non-Google review URLs and insecure logos', () => {
  assert.throws(() => createShopSchema.parse({
    businessName: 'Sharma Bakery',
    primaryCategory: 'Bakery',
    city: 'Lucknow',
    googleReviewUrl: 'https://example.com/review'
  }));
  assert.throws(() => updateShopSchema.parse({ logoUrl: 'http://example.com/logo.png' }));
});

test('inactive shops can be saved before a Google review link is ready', () => {
  const shop = createShopSchema.parse({
    businessName: 'New Cafe',
    primaryCategory: 'Cafe',
    city: 'Lucknow',
    active: false
  });
  assert.equal(shop.active, false);
  assert.equal(shop.googleReviewUrl, '');
});

test('user serialization never exposes password hashes', () => {
  const user = new User({
    name: 'Agency Admin',
    email: 'admin@example.com',
    passwordHash: 'hashed-secret',
    role: 'admin'
  });
  assert.equal(user.toJSON().passwordHash, undefined);
});

test('feedback analytics schema rejects customer review text', () => {
  assert.throws(() => new FeedbackLog({
    shopId: new Shop()._id,
    eventType: 'draft_generated',
    reviewText: 'Private customer text'
  }));
});

test('feedback analytics accepts four generated drafts', async () => {
  const feedback = new FeedbackLog({
    shopId: new Shop()._id,
    eventType: 'draft_generated',
    draftsGenerated: 4
  });
  await feedback.validate();
});
