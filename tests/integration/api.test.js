const request = require('supertest');
const app = require('../../src/app');
const redisClient = require('../../src/config/redis');
const db = require('../../src/config/db');

// Mock dependencies
jest.mock('../../src/config/redis', () => ({
  incr: jest.fn(),
  expire: jest.fn(),
  ttl: jest.fn(),
  get: jest.fn(),
  setEx: jest.fn(),
  sAdd: jest.fn(),
  del: jest.fn(),
  sMembers: jest.fn(),
  connect: jest.fn(),
}));

jest.mock('../../src/config/db', () => ({
  query: jest.fn(),
  pool: { on: jest.fn() }
}));

describe('Integration API Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    redisClient.incr.mockResolvedValue(1); // Allow rate limiter
  });

  it('GET /api/v1/products - Returns list of products', async () => {
    db.query.mockResolvedValue({ rows: [{ id: '1', name: 'Test' }] });
    redisClient.get.mockResolvedValue(null);

    const res = await request(app).get('/api/v1/products');
    expect(res.statusCode).toEqual(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].name).toBe('Test');
  });

  it('POST /api/v1/products - Creates a product', async () => {
    const newProduct = { name: 'Mouse', price: 25.5, stock_quantity: 100 };
    db.query.mockResolvedValue({ rows: [{ id: '123', ...newProduct }] });

    const res = await request(app)
      .post('/api/v1/products')
      .send(newProduct);

    expect(res.statusCode).toEqual(201);
    expect(res.body.name).toBe('Mouse');
  });

  it('Rate Limiting - Returns 429 when max requests exceeded', async () => {
    redisClient.incr.mockResolvedValue(51); // Max requests is 50
    redisClient.ttl.mockResolvedValue(30);

    const res = await request(app).get('/api/v1/products');
    expect(res.statusCode).toEqual(429);
    expect(res.headers['retry-after']).toBe('30');
  });
});
