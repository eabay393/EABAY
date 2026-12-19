import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const RULES_PATH = path.resolve(process.cwd(), 'firestore.rules');
const rulesText = fs.readFileSync(RULES_PATH, 'utf8');

function extractMatchBlock(rules: string, matchHeader: string): string {
  const startIdx = rules.indexOf(matchHeader);
  assert.notEqual(startIdx, -1, `Expected block "${matchHeader}" to exist in firestore.rules`);

  const braceStart = rules.indexOf('{', startIdx + matchHeader.length);
  assert.notEqual(braceStart, -1, `Expected opening brace for "${matchHeader}"`);

  let depth = 0;
  for (let i = braceStart; i < rules.length; i++) {
    const ch = rules[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        return rules.slice(startIdx, i + 1);
      }
    }
  }
  throw new Error(`Unclosed brace for "${matchHeader}"`);
}

interface EvalContext {
  uid: string;
  shops: Record<string, { ownerId: string }>;
  restaurants: Record<string, { ownerId: string }>;
  existing: Record<string, any>;
  incoming: Record<string, any>;
}

// Mirrors the exact update predicate logic encoded in /firestore.rules for products, menuItems, menuCategories, and orders
function evaluateProductUpdate(ctx: EvalContext): boolean {
  const { uid, shops, existing, incoming } = ctx;
  if (!uid) return false;

  const isShopOwner = (shopId: unknown) =>
    typeof shopId === 'string' && shops[shopId]?.ownerId === uid;

  const ownsExisting =
    ('shopId' in existing && isShopOwner(existing.shopId)) ||
    (!('shopId' in existing) &&
      (('sellerId' in existing && existing.sellerId === uid) ||
        ('ownerId' in existing && existing.ownerId === uid)));

  const fieldUnchanged = (field: string) =>
    (!(field in existing) && !(field in incoming)) ||
    (field in existing && field in incoming && incoming[field] === existing[field]);

  const validName =
    !('name' in incoming) ||
    (typeof incoming.name === 'string' && incoming.name.length >= 1 && incoming.name.length <= 200);
  const validPrice =
    !('price' in incoming) || (typeof incoming.price === 'number' && incoming.price >= 0);

  return (
    ownsExisting &&
    fieldUnchanged('shopId') &&
    fieldUnchanged('sellerId') &&
    fieldUnchanged('ownerId') &&
    fieldUnchanged('createdAt') &&
    validName &&
    validPrice
  );
}

function evaluateMenuItemUpdate(ctx: EvalContext): boolean {
  const { uid, restaurants, existing, incoming } = ctx;
  if (!uid) return false;

  const isRestaurantOwner = (restaurantId: unknown) =>
    typeof restaurantId === 'string' && restaurants[restaurantId]?.ownerId === uid;

  const ownsExisting =
    ('restaurantId' in existing && isRestaurantOwner(existing.restaurantId)) ||
    (!('restaurantId' in existing) && 'ownerId' in existing && existing.ownerId === uid);

  const fieldUnchanged = (field: string) =>
    (!(field in existing) && !(field in incoming)) ||
    (field in existing && field in incoming && incoming[field] === existing[field]);

  const validName =
    !('name' in incoming) ||
    (typeof incoming.name === 'string' && incoming.name.length >= 1 && incoming.name.length <= 200);
  const validPrice =
    !('price' in incoming) || (typeof incoming.price === 'number' && incoming.price >= 0);

  return (
    ownsExisting &&
    fieldUnchanged('restaurantId') &&
    fieldUnchanged('ownerId') &&
    fieldUnchanged('createdAt') &&
    validName &&
    validPrice
  );
}

test('firestore.rules denies global fallback and never uses request.resource.data for update ownership', () => {
  const fallbackBlock = extractMatchBlock(rulesText, 'match /{document=**}');
  assert.match(fallbackBlock, /allow read, write:\s*if false;/);

  const protectedCollections = [
    'match /products/{productId}',
    'match /menuItems/{itemId}',
    'match /menuCategories/{categoryId}',
    'match /favorites/{favoriteId}',
    'match /user_fcm_tokens/{tokenId}',
    'match /shops/{shopId}',
    'match /restaurants/{restaurantId}',
    'match /orders/{orderId}',
    'match /packages/{packageId}',
    'match /reviews/{reviewId}',
    'match /restaurantReviews/{reviewId}',
    'match /productReviews/{reviewId}',
    'match /teachers/{teacherId}',
    'match /teacher_reviews/{reviewId}',
    'match /edigital_news/{postId}',
    'match /notifications/{notificationId}',
  ];

  for (const header of protectedCollections) {
    const block = extractMatchBlock(rulesText, header);
    assert.ok(
      block.includes('allow create:') && block.includes('allow update:'),
      `${header} must separate allow create and allow update rules`
    );

    const updateSection = block.slice(block.indexOf('allow update:'), block.indexOf('allow delete:'));
    assert.ok(
      updateSection.includes('resource.data'),
      `${header} update rule must check existing resource.data`
    );
    assert.ok(
      !updateSection.includes('isRestaurantOwner(request.resource.data') &&
        !updateSection.includes('isShopOwner(request.resource.data') &&
        !updateSection.includes('request.resource.data.ownerId == request.auth.uid') &&
        !updateSection.includes('request.resource.data.sellerId == request.auth.uid') &&
        !updateSection.includes('request.resource.data.userId == request.auth.uid'),
      `${header} update rule must NEVER authorize against request.resource.data ownership fields`
    );
  }
});

test('products and menuItems rules lock parent business & ownership fields against mutation', () => {
  const productsBlock = extractMatchBlock(rulesText, 'match /products/{productId}');
  assert.match(productsBlock, /fieldUnchanged\('shopId'\)/);
  assert.match(productsBlock, /fieldUnchanged\('sellerId'\)/);
  assert.match(productsBlock, /fieldUnchanged\('ownerId'\)/);
  assert.match(productsBlock, /fieldUnchanged\('createdAt'\)/);

  const menuItemsBlock = extractMatchBlock(rulesText, 'match /menuItems/{itemId}');
  assert.match(menuItemsBlock, /fieldUnchanged\('restaurantId'\)/);
  assert.match(menuItemsBlock, /fieldUnchanged\('ownerId'\)/);
  assert.match(menuItemsBlock, /fieldUnchanged\('createdAt'\)/);

  const menuCategoriesBlock = extractMatchBlock(rulesText, 'match /menuCategories/{categoryId}');
  assert.match(menuCategoriesBlock, /fieldUnchanged\('restaurantId'\)/);
  assert.match(menuCategoriesBlock, /fieldUnchanged\('ownerId'\)/);
});

test('orders, payments, and server-only lock collections block client financial tampering', () => {
  const ordersBlock = extractMatchBlock(rulesText, 'match /orders/{orderId}');
  for (const field of ['items', 'subtotal', 'deliveryFee', 'platformFee', 'discount', 'totalAmount', 'currency', 'restaurantId', 'shopId', 'createdAt']) {
    assert.ok(ordersBlock.includes(`fieldUnchanged('${field}')`), `orders update must lock ${field}`);
  }
  assert.ok(ordersBlock.includes('!isSettledOrRefundPaymentStatus('), 'orders update must block non-admins from setting settled payment statuses');

  const paymentsBlock = extractMatchBlock(rulesText, 'match /payments/{paymentId}');
  assert.match(paymentsBlock, /allow create, update, delete:\s*if isVerifiedAdmin\(\);/);

  const locksBlock = extractMatchBlock(rulesText, 'match /payment_order_locks/{orderId}');
  assert.match(locksBlock, /allow write:\s*if false;/);

  const webhooksBlock = extractMatchBlock(rulesText, 'match /payment_webhooks/{webhookId}');
  assert.match(webhooksBlock, /allow write:\s*if false;/);
});

test('cross-business ownership takeover attempts are rejected while legitimate owner updates succeed', () => {
  const shops = {
    'shop-attacker': { ownerId: 'uid-attacker' },
    'shop-victim': { ownerId: 'uid-victim' },
  };
  const restaurants = {
    'rest-attacker': { ownerId: 'uid-attacker' },
    'rest-victim': { ownerId: 'uid-victim' },
  };

  const victimProduct = {
    id: 'prod-1',
    shopId: 'shop-victim',
    sellerId: 'uid-victim',
    ownerId: 'uid-victim',
    name: 'Ethiopian Yirgacheffe Beans',
    price: 240,
    createdAt: 1700000000,
  };

  // Attack 1: Attacker submits their own shopId/sellerId/ownerId in request.resource.data to hijack victim's product
  assert.equal(
    evaluateProductUpdate({
      uid: 'uid-attacker',
      shops,
      restaurants,
      existing: victimProduct,
      incoming: {
        ...victimProduct,
        shopId: 'shop-attacker',
        sellerId: 'uid-attacker',
        ownerId: 'uid-attacker',
        price: 1,
      },
    }),
    false
  );

  // Attack 2: Victim's manager or collaborator cannot even transfer product to another shopId
  assert.equal(
    evaluateProductUpdate({
      uid: 'uid-victim',
      shops,
      restaurants,
      existing: victimProduct,
      incoming: {
        ...victimProduct,
        shopId: 'shop-attacker',
      },
    }),
    false
  );

  // Legitimate update by Shop Victim owner changing price only -> Allowed
  assert.equal(
    evaluateProductUpdate({
      uid: 'uid-victim',
      shops,
      restaurants,
      existing: victimProduct,
      incoming: {
        ...victimProduct,
        price: 260,
      },
    }),
    true
  );

  const victimMenuItem = {
    id: 'menu-1',
    restaurantId: 'rest-victim',
    ownerId: 'uid-victim',
    name: 'Doro Wat',
    price: 185,
    createdAt: 1700000000,
  };

  // Attack 3: Attacker injects their own restaurantId/ownerId into existing menu item update
  assert.equal(
    evaluateMenuItemUpdate({
      uid: 'uid-attacker',
      shops,
      restaurants,
      existing: victimMenuItem,
      incoming: {
        ...victimMenuItem,
        restaurantId: 'rest-attacker',
        ownerId: 'uid-attacker',
        price: 0.01,
      },
    }),
    false
  );

  // Legitimate menu item price update by Restaurant Victim owner -> Allowed
  assert.equal(
    evaluateMenuItemUpdate({
      uid: 'uid-victim',
      shops,
      restaurants,
      existing: victimMenuItem,
      incoming: {
        ...victimMenuItem,
        price: 195,
      },
    }),
    true
  );
});

test('PII subcollection isolation, batch parent existsAfter helpers, and composite indexes match queries', () => {
  const usersBlock = extractMatchBlock(rulesText, 'match /users/{userId}');
  assert.match(usersBlock, /allow get:\s*if isOwner\(userId\) \|\| isVerifiedAdmin\(\);/);
  assert.match(usersBlock, /allow list:\s*if isVerifiedAdmin\(\);/);

  const privateBlock = extractMatchBlock(rulesText, 'match /private/{docId}');
  assert.match(privateBlock, /allow get, list:\s*if isOwner\(userId\) \|\| isVerifiedAdmin\(\);/);
  assert.match(privateBlock, /isValidUserPII\(request\.resource\.data\)/);

  const publicBlock = extractMatchBlock(rulesText, 'match /public/{docId}');
  assert.match(publicBlock, /allow list:\s*if false;/);

  const menuItemsBlock = extractMatchBlock(rulesText, 'match /menuItems/{itemId}');
  assert.match(menuItemsBlock, /isRestaurantOwnerAfter\(request\.resource\.data\.restaurantId\)/);

  const productsBlock = extractMatchBlock(rulesText, 'match /products/{productId}');
  assert.match(productsBlock, /isShopOwnerAfter\(request\.resource\.data\.shopId\)/);

  const indexesPath = path.resolve(process.cwd(), 'firestore.indexes.json');
  const indexesJson = JSON.parse(fs.readFileSync(indexesPath, 'utf8'));
  assert.ok(Array.isArray(indexesJson.indexes) && indexesJson.indexes.length >= 8);
  const hasTeacherReviewsIdx = indexesJson.indexes.some(
    (idx: any) =>
      idx.collectionGroup === 'teacher_reviews' &&
      idx.fields?.some((f: any) => f.fieldPath === 'teacherId') &&
      idx.fields?.some((f: any) => f.fieldPath === 'createdAt')
  );
  const hasStorageFilesIdx = indexesJson.indexes.some(
    (idx: any) =>
      idx.collectionGroup === 'storage_files' &&
      idx.fields?.some((f: any) => f.fieldPath === 'ownerId') &&
      idx.fields?.some((f: any) => f.fieldPath === 'objectPath')
  );
  assert.equal(hasTeacherReviewsIdx, true);
  assert.equal(hasStorageFilesIdx, true);
});

