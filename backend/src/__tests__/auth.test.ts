import request from 'supertest';
import app from '../index';
import { prisma } from '../lib/prisma';

afterAll(async () => {
  await prisma.$disconnect();
});

describe('POST /api/auth/register', () => {
  const testEmail = `test_${Date.now()}@example.com`;

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: testEmail } });
  });

  it('should register a new user and return a token', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: testEmail,
      password: 'Password123!',
      role: 'DEVELOPER',
    });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe(testEmail);
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('should return 400 for invalid email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Bad User',
      email: 'not-an-email',
      password: 'Password123!',
    });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('errors');
  });

  it('should return 400 for weak password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Bad User',
      email: 'weak@example.com',
      password: 'weak',
    });

    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  const loginEmail = `login_${Date.now()}@example.com`;

  beforeAll(async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Login User',
      email: loginEmail,
      password: 'Password123!',
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: loginEmail } });
  });

  it('should login and return a token', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: loginEmail,
      password: 'Password123!',
    });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
  });

  it('should return 401 for wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: loginEmail,
      password: 'WrongPassword1!',
    });

    expect(res.status).toBe(401);
  });
});

describe('GET /api/auth/me', () => {
  const meEmail = `me_${Date.now()}@example.com`;
  let token: string;

  beforeAll(async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Me User',
      email: meEmail,
      password: 'Password123!',
    });
    token = res.body.token;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: meEmail } });
  });

  it('should return current user with valid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.email).toBe(meEmail);
  });

  it('should return 401 without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});
