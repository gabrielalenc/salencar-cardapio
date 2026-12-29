import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PRODUCTS } from '../data/products.js';
import { createPurchaseIntent } from './purchaseAccess.js';
import { createCartKey, serializeCartItems } from './cartStorage.js';
import { getQuantityPricing, repriceCartItems } from './pricing.js';
import { formatWhatsAppOrderItem, getOrderItemSummary } from './orderItemSummary.js';

const morango = PRODUCTS.find((product) => product.id === 'batida-morango-geleia-400ml');
const withAlcohol = morango.bases.find((base) => base.id === 'com-alcool');
const withoutAlcohol = morango.bases.find((base) => base.id === 'sem-alcool');

test('the batidas catalog contains the requested 400 ml flavors', () => {
  assert.equal(PRODUCTS.length, 8);
  assert.deepEqual(PRODUCTS.map((product) => product.name), [
    'Morango com geleia da fruta - 400 ml',
    'Morango com creme de avelã - 400 ml',
    'Maracujá - 400 ml',
    'Maracujá com creme de avelã - 400 ml',
    'Limão - 400 ml',
    'Açaí normal',
    'Açaí com creme de avelã',
    'Espanhola',
  ]);
  assert.equal(PRODUCTS.find((product) => product.id === 'batida-morango-geleia-400ml').image, '/images/batida-morango.jpg');
  assert.equal(PRODUCTS.find((product) => product.id === 'batida-morango-creme-avela-400ml').image, '/images/batida-morango-geleia.jpg');
  assert.equal(PRODUCTS.find((product) => product.id === 'batida-maracuja-creme-avela-400ml').image, '/images/batida-maracuja-creme-avela.jpg');
  assert.equal(PRODUCTS.find((product) => product.id === 'batida-acai-creme-avela-400ml').image, '/images/batida-acai-creme-avela.jpg');
  assert.ok(PRODUCTS.every((product) => existsSync(new URL(`../../public${product.image}`, import.meta.url))));
  assert.ok(PRODUCTS.every((product) => product.category === 'batidas'));
  assert.ok(PRODUCTS.filter((product) => !['batida-acai-400ml', 'batida-acai-creme-avela-400ml'].includes(product.id)).every((product) => product.volume === '400 ml'));
  assert.equal(PRODUCTS.find((product) => product.id === 'batida-acai-400ml').volume, undefined);
  assert.equal(PRODUCTS.find((product) => product.id === 'batida-acai-creme-avela-400ml').volume, undefined);
  assert.ok(PRODUCTS.filter((product) => product.id !== 'batida-acai-creme-avela-400ml').every((product) => product.price === 16));
  assert.ok(PRODUCTS.every((product) => product.bundlePrice === 30));
  assert.ok(PRODUCTS.every((product) => !/com álcool|sem álcool/i.test(`${product.name} ${product.description}`)));
});

test('batida pricing is R$ 16 each and R$ 30 for two', () => {
  assert.deepEqual(getQuantityPricing(morango, 1, withAlcohol), { unitPrice: 16, totalPrice: 16 });
  assert.deepEqual(getQuantityPricing(morango, 2, withAlcohol), { unitPrice: 15, totalPrice: 30 });
  assert.deepEqual(getQuantityPricing(morango, 3, withAlcohol), { unitPrice: 15.33, totalPrice: 46 });
  assert.deepEqual(getQuantityPricing(morango, 4, withAlcohol), { unitPrice: 15, totalPrice: 60 });
});

test('açaí com creme de avelã requires a size and preserves both prices', () => {
  const acai = PRODUCTS.find((product) => product.id === 'batida-acai-creme-avela-400ml');
  const size300 = acai.bases.find((base) => base.id === '300ml');
  const size500 = acai.bases.find((base) => base.id === '500ml');
  assert.equal(acai.optionLabel, 'Escolha o tamanho');
  assert.equal(acai.requiresDrinkType, false);
  assert.deepEqual(getQuantityPricing(acai, 1, size300), { unitPrice: 15, totalPrice: 15 });
  assert.deepEqual(getQuantityPricing(acai, 1, size500), { unitPrice: 20, totalPrice: 20 });
  assert.notEqual(createCartKey(acai.id, size300.id), createCartKey(acai.id, size500.id));
  assert.equal(getOrderItemSummary({ product: acai, base: size500, quantity: 1, unitPrice: 20, totalPrice: 20 }).type, '500 ml');
});

test('different drink types create separate cart lines and persist their option', () => {
  const alcoholKey = createCartKey(morango.id, withAlcohol.id);
  const noAlcoholKey = createCartKey(morango.id, withoutAlcohol.id);
  assert.notEqual(alcoholKey, noAlcoholKey);
  assert.equal(alcoholKey, createCartKey(morango.id, withAlcohol.id));

  const serialized = serializeCartItems([
    { cartKey: alcoholKey, product: morango, base: withAlcohol, quantity: 1 },
    { cartKey: noAlcoholKey, product: morango, base: withoutAlcohol, quantity: 1 },
  ]);
  assert.deepEqual(serialized.map((item) => item.base_id), ['com-alcool', 'sem-alcool']);
  const repriced = repriceCartItems([
    { cartKey: alcoholKey, product: morango, base: withAlcohol, quantity: 1 },
    { cartKey: noAlcoholKey, product: morango, base: withoutAlcohol, quantity: 1 },
  ]);
  assert.deepEqual(repriced.map((item) => item.totalPrice), [15, 15]);
});

test('the two for R$ 30 offer also applies across separate flavors and drink types', () => {
  const passionFruit = PRODUCTS.find((product) => product.id === 'batida-maracuja-geleia-400ml');
  const noAlcohol = passionFruit.bases.find((base) => base.id === 'sem-alcool');
  const repriced = repriceCartItems([
    { product: morango, base: withAlcohol, extras: [], quantity: 1 },
    { product: passionFruit, base: noAlcohol, extras: [], quantity: 1 },
  ]);
  assert.deepEqual(repriced.map((item) => item.totalPrice), [15, 15]);
  assert.equal(repriced.reduce((sum, item) => sum + item.totalPrice, 0), 30);
});

test('direct checkout intent keeps the selected drink type and quantity', () => {
  const intent = createPurchaseIntent(morango, 'checkout', withoutAlcohol, [], '', 2);
  assert.equal(intent.action, 'checkout');
  assert.equal(intent.baseId, 'sem-alcool');
  assert.equal(intent.quantity, 2);
});

test('checkout summary and WhatsApp item text include volume, drink type, unit price, and subtotal', () => {
  const item = { product: morango, base: withoutAlcohol, quantity: 2, unitPrice: 15, totalPrice: 30 };
  const summary = getOrderItemSummary(item);
  const whatsappText = formatWhatsAppOrderItem(item, (amount) => `R$ ${amount.toFixed(2)}`);
  assert.equal(summary.typeLabel, 'Tipo');
  assert.equal(summary.type, 'Sem álcool');
  assert.equal(summary.volume, '400 ml');
  assert.match(whatsappText, /Tipo: Sem álcool/);
  assert.match(whatsappText, /Volume: 400 ml/);
  assert.match(whatsappText, /Valor unitário: R\$ 15\.00/);
  assert.match(whatsappText, /Subtotal: R\$ 30\.00/);
});
