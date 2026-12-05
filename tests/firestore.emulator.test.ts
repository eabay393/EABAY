import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore';

const emulatorHostEnv = process.env.FIRESTORE_EMULATOR_HOST;

function parseEmulatorHost(raw?: string): { host: string; port: number } {
  const value = (raw || '127.0.0.1:8080').replace(/^https?:\/\//, '');
  const idx = value.lastIndexOf(':');
  if (idx === -1) return { host: value, port: 8080 };
  const host = value.slice(0, idx) || '127.0.0.1';
  const port = Number(value.slice(idx + 1)) || 8080;
  return { host, port };
}

test(
  'enforces actual firestore.rules against Firebase Emulator across ownership takeovers, order tampering, admin verification, and financial locks',
  { skip: !emulatorHostEnv ? 'Run inside firebase emulators:exec --only firestore' : false },
  async (t) => {
    const { host, port } = parseEmulatorHost(emulatorHostEnv);
    const rules = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');

    const testEnv: RulesTestEnvironment = await initializeTestEnvironment({
      projectId: 'demo-eabay-rules',
      firestore: {
        host,
        port,
        rules,
      },
    });

    t.after(async () => {
      await testEnv.cleanup();
    });

    // Seed baseline data using admin-bypass security context
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore() as any;

      await setDoc(doc(db, 'restaurants', 'rest-a'), {
        id: 'rest-a',
        ownerId: 'uid-owner-a',
        name: 'Abyssinia Kitchen',
        status: 'APPROVED',
        createdAt: 1000,
      });
      await setDoc(doc(db, 'restaurants', 'rest-b'), {
        id: 'rest-b',
        ownerId: 'uid-attacker',
        name: 'Attacker Bistro',
        status: 'APPROVED',
        createdAt: 1000,
      });

      await setDoc(doc(db, 'shops', 'shop-a'), {
        id: 'shop-a',
        ownerId: 'uid-owner-a',
        name: 'Lalibela Market',
        status: 'APPROVED',
        createdAt: 1000,
      });
      await setDoc(doc(db, 'shops', 'shop-b'), {
        id: 'shop-b',
        ownerId: 'uid-attacker',
        name: 'Attacker Shop',
        status: 'APPROVED',
        createdAt: 1000,
      });

      await setDoc(doc(db, 'menuCategories', 'cat-a'), {
        id: 'cat-a',
        restaurantId: 'rest-a',
        ownerId: 'uid-owner-a',
        name: 'Traditional Mains',
        createdAt: 1000,
      });

      await setDoc(doc(db, 'menuItems', 'item-a'), {
        id: 'item-a',
        restaurantId: 'rest-a',
        ownerId: 'uid-owner-a',
        name: 'Doro Wat',
        price: 120,
        createdAt: 1000,
      });

      await setDoc(doc(db, 'products', 'prod-a'), {
        id: 'prod-a',
        shopId: 'shop-a',
        sellerId: 'uid-owner-a',
        ownerId: 'uid-owner-a',
        name: 'Berbere Spice 500g',
        price: 85,
        createdAt: 1000,
      });

      await setDoc(doc(db, 'users', 'uid-owner-a'), {
        uid: 'uid-owner-a',
        email: 'owner.a@example.com',
        role: 'restaurant_owner',
        status: 'APPROVED',
        phone: '+27820000001',
        createdAt: 1000,
      });

      await setDoc(doc(db, 'admins', 'uid-registry-admin'), {
        uid: 'uid-registry-admin',
        role: 'SUPER_ADMIN',
      });
    });

    const unauthDb = testEnv.unauthenticatedContext().firestore() as any;
    const ownerADb = testEnv
      .authenticatedContext('uid-owner-a', { email: 'owner.a@example.com', email_verified: true })
      .firestore() as any;
    const attackerDb = testEnv
      .authenticatedContext('uid-attacker', { email: 'attacker@example.com', email_verified: true })
      .firestore() as any;
    const customerDb = testEnv
      .authenticatedContext('uid-customer', { email: 'customer@example.com', email_verified: true })
      .firestore() as any;
    const spoofedUnverifiedAdminDb = testEnv
      .authenticatedContext('uid-spoof-admin', {
        email: 'psowbma18@gmail.com',
        email_verified: false,
      })
      .firestore() as any;
    const verifiedFounderAdminDb = testEnv
      .authenticatedContext('uid-founder-admin', {
        email: 'psowbma18@gmail.com',
        email_verified: true,
      })
      .firestore() as any;
    const registryAdminDb = testEnv
      .authenticatedContext('uid-registry-admin', { email: 'ops@eabay.app', email_verified: true })
      .firestore() as any;

    await t.test('blocks default-deny unknown collections and unauthenticated private reads', async () => {
      await assertFails(getDoc(doc(attackerDb, 'unknown_secret_collection', 'secret-1')));
      await assertFails(setDoc(doc(attackerDb, 'unknown_secret_collection', 'secret-1'), { x: 1 }));
      await assertFails(getDoc(doc(unauthDb, 'users', 'uid-owner-a')));
    });

    await t.test('blocks cross-user PII access and admin privilege escalation on /users and /admins', async () => {
      await assertFails(getDoc(doc(attackerDb, 'users', 'uid-owner-a')));
      await assertFails(getDocs(collection(attackerDb, 'users')));
      await assertFails(getDoc(doc(attackerDb, 'admins', 'uid-registry-admin')));

      // Unverified email claim matching admin email must STILL be rejected
      await assertFails(getDoc(doc(spoofedUnverifiedAdminDb, 'users', 'uid-owner-a')));
      await assertFails(getDoc(doc(spoofedUnverifiedAdminDb, 'admins', 'uid-registry-admin')));

      // Self-promotion to admin / escalation flags blocked on create and update
      await assertFails(
        setDoc(doc(customerDb, 'users', 'uid-customer'), {
          uid: 'uid-customer',
          role: 'admin',
          email: 'customer@example.com',
          createdAt: 2000,
        })
      );
      await assertFails(
        setDoc(doc(customerDb, 'users', 'uid-customer'), {
          uid: 'uid-customer',
          role: 'customer',
          isAdmin: true,
          createdAt: 2000,
        })
      );
      await assertSucceeds(
        setDoc(doc(customerDb, 'users', 'uid-customer'), {
          uid: 'uid-customer',
          role: 'customer',
          displayName: 'Legit Customer',
          createdAt: 2000,
        })
      );
      await assertFails(
        updateDoc(doc(customerDb, 'users', 'uid-customer'), {
          adminRole: 'SUPER_ADMIN',
        })
      );

      // Verified admins CAN read user profiles & admin registry
      await assertSucceeds(getDoc(doc(verifiedFounderAdminDb, 'users', 'uid-owner-a')));
      await assertSucceeds(getDoc(doc(registryAdminDb, 'admins', 'uid-registry-admin')));
    });

    await t.test('blocks cross-business ownership takeover attempts on products, menuItems, and menuCategories', async () => {
      // Attacker (owner of shop-b) attempts to take over shop-a's product by rewriting shopId/sellerId/ownerId
      await assertFails(
        updateDoc(doc(attackerDb, 'products', 'prod-a'), {
          shopId: 'shop-b',
          sellerId: 'uid-attacker',
          ownerId: 'uid-attacker',
          price: 1,
        })
      );
      await assertFails(
        updateDoc(doc(attackerDb, 'products', 'prod-a'), {
          price: 1,
        })
      );
      await assertFails(deleteDoc(doc(attackerDb, 'products', 'prod-a')));

      // Attacker cannot create a product inside victim's shop-a
      await assertFails(
        setDoc(doc(attackerDb, 'products', 'prod-forged'), {
          id: 'prod-forged',
          shopId: 'shop-a',
          sellerId: 'uid-attacker',
          ownerId: 'uid-attacker',
          name: 'Injected Product',
          price: 1,
          createdAt: 2000,
        })
      );

      // Legitimate owner cannot reassign shopId either, but CAN update price & name
      await assertFails(
        updateDoc(doc(ownerADb, 'products', 'prod-a'), {
          shopId: 'shop-b',
        })
      );
      await assertSucceeds(
        updateDoc(doc(ownerADb, 'products', 'prod-a'), {
          price: 95,
        })
      );

      // Same ownership takeover checks on menuItems & menuCategories
      await assertFails(
        updateDoc(doc(attackerDb, 'menuItems', 'item-a'), {
          restaurantId: 'rest-b',
          ownerId: 'uid-attacker',
          price: 1,
        })
      );
      await assertFails(
        updateDoc(doc(attackerDb, 'menuCategories', 'cat-a'), {
          restaurantId: 'rest-b',
          ownerId: 'uid-attacker',
        })
      );
      await assertFails(deleteDoc(doc(attackerDb, 'menuItems', 'item-a')));
      await assertSucceeds(
        updateDoc(doc(ownerADb, 'menuItems', 'item-a'), {
          price: 135,
        })
      );
    });

    await t.test('blocks financial tampering and unauthorized cross-user access on orders', async () => {
      // Customer cannot create an order pre-marked as PAID
      await assertFails(
        setDoc(doc(customerDb, 'orders', 'ord-prepaid-fraud'), {
          id: 'ord-prepaid-fraud',
          customerId: 'uid-customer',
          restaurantId: 'rest-a',
          totalAmount: 100,
          paymentStatus: 'PAID',
          status: 'NEW',
          createdAt: 3000,
        })
      );

      // Customer creates valid unpaid order
      await assertSucceeds(
        setDoc(doc(customerDb, 'orders', 'ord-valid-1'), {
          id: 'ord-valid-1',
          customerId: 'uid-customer',
          restaurantId: 'rest-a',
          items: [{ id: 'item-a', quantity: 1 }],
          subtotal: 135,
          deliveryFee: 20,
          platformFee: 1.5,
          discount: 0,
          totalAmount: 156.5,
          currency: 'ZAR',
          paymentStatus: 'PAYMENT_REQUIRED',
          status: 'NEW',
          createdAt: 3000,
        })
      );

      // Another unrelated user cannot read or tamper with ord-valid-1
      await assertFails(getDoc(doc(attackerDb, 'orders', 'ord-valid-1')));
      await assertFails(
        updateDoc(doc(attackerDb, 'orders', 'ord-valid-1'), {
          status: 'CANCELLED',
        })
      );

      // Customer cannot tamper with totalAmount, items, discount, or mark order PAID
      await assertFails(
        updateDoc(doc(customerDb, 'orders', 'ord-valid-1'), {
          totalAmount: 0.01,
        })
      );
      await assertFails(
        updateDoc(doc(customerDb, 'orders', 'ord-valid-1'), {
          paymentStatus: 'PAID',
        })
      );

      // Assigned restaurant owner (ownerA) can read ord-valid-1 and update fulfillment status
      await assertSucceeds(getDoc(doc(ownerADb, 'orders', 'ord-valid-1')));
      await assertSucceeds(
        updateDoc(doc(ownerADb, 'orders', 'ord-valid-1'), {
          status: 'CONFIRMED',
        })
      );
    });

    await t.test('locks down payments, payment_order_locks, payment_webhooks, and ledgerEntries from clients', async () => {
      await assertFails(
        setDoc(doc(customerDb, 'payments', 'pay-forged'), {
          paymentId: 'pay-forged',
          orderId: 'ord-valid-1',
          customerId: 'uid-customer',
          amount: 156.5,
          status: 'PAYMENT_VERIFIED',
        })
      );
      await assertFails(
        setDoc(doc(attackerDb, 'payment_order_locks', 'ord-valid-1'), {
          orderId: 'ord-valid-1',
          transactionId: 'tx-fake',
        })
      );
      await assertFails(
        setDoc(doc(attackerDb, 'payment_webhooks', 'wh-fake'), {
          webhookKey: 'wh-fake',
        })
      );
      await assertFails(
        setDoc(doc(ownerADb, 'ledgerEntries', 'led-fake'), {
          orderId: 'ord-valid-1',
          amount: 156.5,
        })
      );
      // Spoofed unverified admin email is also blocked from client payment writes
      await assertFails(
        setDoc(doc(spoofedUnverifiedAdminDb, 'payments', 'pay-spoof'), {
          paymentId: 'pay-spoof',
          status: 'PAYMENT_VERIFIED',
        })
      );
    });
  }
);
