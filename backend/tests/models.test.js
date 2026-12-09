const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');
const Product = require('../src/models/Product');
const Order = require('../src/models/Order');
const Review = require('../src/models/Review');

const productData = (overrides = {}) => ({
  title: 'Air Test One',
  description: 'A test sneaker',
  brand: 'Nike',
  category: 'Sneakers',
  gender: 'Unisex',
  price: 200,
  variants: [{ size: '9', stock: 3 }, { size: '10', stock: 2 }],
  ...overrides,
});

const orderData = (product) => ({
  user: new mongoose.Types.ObjectId(),
  items: [{
    product: product._id, title: product.title, image: 'x.jpg', brand: product.brand,
    size: '9', price: 200, quantity: 1, subtotal: 200,
  }],
  paymentMethod: 'cod',
  subtotal: 200,
  totalPrice: 200,
});

describe('model save hooks', () => {
  it('Product gets a slug and stock totals, and a duplicate title gets a distinct slug', async () => {
    const a = await Product.create(productData());
    expect(a.slug).toBe('air-test-one');
    expect(a.totalStock).toBe(5);
    expect(a.isAvailable).toBe(true);

    const b = await Product.create(productData());
    expect(b.slug).not.toBe(a.slug);
    expect(b.slug.startsWith('air-test-one-')).toBe(true);
  });

  it('Product with no stock is marked unavailable', async () => {
    const p = await Product.create(productData({ variants: [{ size: '9', stock: 0 }] }));
    expect(p.isAvailable).toBe(false);
  });

  it('Order gets an order number and records status changes', async () => {
    const product = await Product.create(productData());
    const order = await Order.create(orderData(product));
    expect(order.orderNumber).toMatch(/^SV[A-Z0-9]+0001$/);
    // The default status is not a modification, so history starts empty.
    expect(order.statusHistory).toHaveLength(0);

    order.orderStatus = 'shipped';
    await order.save();
    expect(order.statusHistory.map((h) => h.status)).toEqual(['shipped']);
  });

  it('Review updates the product rating average', async () => {
    const product = await Product.create(productData());
    for (const rating of [5, 2]) {
      await Review.create({ user: new mongoose.Types.ObjectId(), product: product._id, rating, comment: 'ok' });
    }
    await Review.calcAverageRatings(product._id);
    const fresh = await Product.findById(product._id);
    expect(fresh.ratings).toMatchObject({ average: 3.5, count: 2 });
  });
});

describe('product API', () => {
  it('lists products and fetches one by slug', async () => {
    await Product.create(productData());

    const list = await request(app).get('/api/products');
    expect(list.status).toBe(200);
    expect(list.body.data).toHaveLength(1);

    const one = await request(app).get('/api/products/air-test-one');
    expect(one.status).toBe(200);
    expect(one.body.data.product.title).toBe('Air Test One');
  });

  it('blocks anonymous product creation', async () => {
    const res = await request(app).post('/api/products').send(productData());
    expect(res.status).toBe(401);
  });
});
