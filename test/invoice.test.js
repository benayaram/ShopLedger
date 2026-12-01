const test = require('node:test');
const assert = require('node:assert');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(id, name, price, qty, hsn, gstRate) {
  return {
    id: id,
    name: name,
    sku: 'SKU-' + id,
    price: price,
    qty: qty,
    hsn: hsn,
    gstRate: gstRate
  };
}

function calculate(id, items, coupon) {
  return {
    invoice: invoice.computeInvoiceFigures({ id: id, items: items, coupon: coupon }),
    checkout: pricing.computeTotals(items, coupon)
  };
}

test('CURRENT BEHAVIOUR: #1001 mixed 5% and 12% items without a coupon match checkout', function () {
  const items = [
    item(1, 'Rice 5kg', 640, 1, '1006', 5),
    item(2, 'Ghee 500ml', 780, 1, '0405', 12)
  ];
  const result = calculate(1001, items, '');

  assert.deepStrictEqual(result.invoice, {
    subtotal: 1420,
    discount: 0,
    tax: 125.6,
    cgst: 62.8,
    sgst: 62.8,
    total: 1545.6,
    rows: [
      { name: 'Rice 5kg', sku: 'SKU-1', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 32 },
      { name: 'Ghee 500ml', sku: 'SKU-2', hsn: '0405', qty: 1, price: 780, gstPercent: 12, line: 780, lineTax: 93.6 }
    ]
  });
  assert.strictEqual(result.invoice.total, result.checkout.total);
  assert.strictEqual(result.invoice.tax, result.checkout.tax);
});

test('CURRENT BEHAVIOUR: #1002 SAVE10 invoice matches checkout discount and GST', function () {
  const items = [item(3, 'Packaged Tea', 300, 2, '0902', 18)];
  const result = calculate(1002, items, 'SAVE10');

  assert.deepStrictEqual(result.invoice, {
    subtotal: 600,
    discount: 60,
    tax: 97.2,
    cgst: 48.6,
    sgst: 48.6,
    total: 637.2,
    rows: [
      { name: 'Packaged Tea', sku: 'SKU-3', hsn: '0902', qty: 2, price: 300, gstPercent: 18, line: 600, lineTax: 97.2 }
    ]
  });
  assert.strictEqual(result.checkout.discount, 60);
  assert.strictEqual(result.checkout.tax, 97.2);
  assert.strictEqual(result.invoice.total, result.checkout.total);
});

test('CURRENT BEHAVIOUR: #1004 SAVE10 invoice applies the cap on a 2240 rupee subtotal', function () {
  const items = [item(4, 'Bulk Ghee', 1120, 2, '0405', 12)];
  const result = calculate(1004, items, 'SAVE10');

  assert.deepStrictEqual(result.invoice, {
    subtotal: 2240,
    discount: 150,
    tax: 250.8,
    cgst: 125.4,
    sgst: 125.4,
    total: 2340.8,
    rows: [
      { name: 'Bulk Ghee', sku: 'SKU-4', hsn: '0405', qty: 2, price: 1120, gstPercent: 12, line: 2240, lineTax: 250.8 }
    ]
  });
  assert.strictEqual(result.checkout.discount, 150);
  assert.strictEqual(result.checkout.tax, 250.8);
  assert.strictEqual(result.checkout.total, 2340.8);
});

test('CURRENT BEHAVIOUR: #1008 all 18% items without a coupon match checkout', function () {
  const items = [
    item(5, 'Coffee Blend', 450, 2, '0901', 18),
    item(6, 'Syrup', 300, 1, '2106', 18)
  ];
  const result = calculate(1008, items, '');

  assert.deepStrictEqual(result.invoice, {
    subtotal: 1200,
    discount: 0,
    tax: 216,
    cgst: 108,
    sgst: 108,
    total: 1416,
    rows: [
      { name: 'Coffee Blend', sku: 'SKU-5', hsn: '0901', qty: 2, price: 450, gstPercent: 18, line: 900, lineTax: 162 },
      { name: 'Syrup', sku: 'SKU-6', hsn: '2106', qty: 1, price: 300, gstPercent: 18, line: 300, lineTax: 54 }
    ]
  });
  assert.strictEqual(result.invoice.total, result.checkout.total);
  assert.strictEqual(result.invoice.tax, result.checkout.tax);
});

test('invoice matches checkout HSN tax and capped coupon totals', function () {
  const items = [item(7, 'Wholesale Rice', 1120, 2, '1006')];
  const result = calculate(1004, items, 'SAVE10');

  assert.deepStrictEqual({
    subtotal: result.invoice.subtotal,
    discount: result.invoice.discount,
    tax: result.invoice.tax,
    cgst: result.invoice.cgst,
    sgst: result.invoice.sgst,
    total: result.invoice.total
  }, {
    subtotal: result.checkout.subtotal,
    discount: result.checkout.discount,
    tax: result.checkout.tax,
    cgst: result.checkout.cgst,
    sgst: result.checkout.sgst,
    total: result.checkout.total
  });
  assert.strictEqual(result.invoice.rows[0].gstPercent, 5);
  assert.strictEqual(result.invoice.rows[0].lineTax, result.checkout.lines[0].tax);
});
