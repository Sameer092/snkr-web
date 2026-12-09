const request = require('supertest');
const app = require('../src/app');

const user = { name: 'Test User', email: 'test@example.com', password: 'Passw0rd!123' };

describe('auth', () => {
  it('registers a user without leaking the password hash', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(201);
    expect(res.body.data.accessToken).toEqual(expect.any(String));
    expect(res.body.data.user.email).toBe(user.email);
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('rejects an invalid registration payload', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'x', email: 'not-an-email', password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field).sort()).toEqual(['email', 'name', 'password']);
  });

  it('rejects a duplicate email', async () => {
    await request(app).post('/api/auth/register').send(user);
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(409);
  });

  it('logs in with the right password and rejects the wrong one', async () => {
    await request(app).post('/api/auth/register').send(user);

    const ok = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: user.password });
    expect(ok.status).toBe(200);
    expect(ok.body.data.accessToken).toEqual(expect.any(String));

    const bad = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'wrong-password' });
    expect(bad.status).toBe(401);
  });

  it('GET /me requires a token and returns the user with one', async () => {
    const reg = await request(app).post('/api/auth/register').send(user);

    const anon = await request(app).get('/api/auth/me');
    expect(anon.status).toBe(401);

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${reg.body.data.accessToken}`);
    expect(me.status).toBe(200);
  });
});
