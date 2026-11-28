import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../server.js';

test.describe('IncidentFlow - Complete 10 Auth & Deployment Test Cases', () => {
  let mongoServer;
  const testEmail = `devops_test_${Date.now()}@incidentflow.io`;
  const testPassword = 'SecurePassword123!';
  let authToken = '';

  test.before(async () => {
    process.env.NODE_ENV = 'test';
    process.env.JWT_SECRET = 'test_jwt_secret_key_2026_incidentflow';
    if (mongoose.connection.readyState === 0) {
      mongoServer = await MongoMemoryServer.create();
      await mongoose.connect(mongoServer.getUri());
    }
    const User = (await import('../models/User.js')).default;
    await User.create({
      name: 'System Root Admin',
      email: 'root.admin@incidentflow.io',
      password: 'AdminPassword123!',
      role: 'admin',
      department: 'Executive',
    });
  });

  test.after(async () => {
    if (mongoServer) {
      await mongoose.disconnect();
      await mongoServer.stop();
    }
  });

  test('Test Case 1: Register a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'DevOps Test User',
        email: testEmail,
        password: testPassword,
        role: 'reporter',
        department: 'Infrastructure',
      });
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.token);
    assert.equal(res.body.data.user.email, testEmail.toLowerCase());
  });

  test('Test Case 2: Log in with correct credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: testPassword,
      });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.token);
    authToken = res.body.data.token;
  });

  test('Test Case 3: Log in with an incorrect password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: 'WrongPassword999!',
      });
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  test('Test Case 4: Log in with an unregistered email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'unregistered_9999@incidentflow.io',
        password: 'SomePassword123!',
      });
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  test('Test Case 5: Refresh dashboard verification (/api/auth/me)', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, testEmail.toLowerCase());
  });

  test('Test Case 6: Access protected route without token (should be 401)', async () => {
    const res = await request(app).get('/api/dashboard/stats');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  test('Test Case 7: Log out (/api/auth/logout)', async () => {
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  test('Test Case 8: Access protected route after logout without token', async () => {
    const res = await request(app).get('/api/dashboard/stats');
    assert.equal(res.status, 401);
  });

  test('Test Case 9: Verify role-based restriction (Reporter blocked from /api/users)', async () => {
    const res = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
  });

  test('Test Case 10: Verify CORS preflight and credentials from Vercel domain', async () => {
    const res = await request(app)
      .options('/api/auth/login')
      .set('Origin', 'https://incident-flow-sigma.vercel.app')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'Content-Type, Authorization');
    assert.equal(res.status, 200);
    assert.equal(
      res.headers['access-control-allow-origin'],
      'https://incident-flow-sigma.vercel.app'
    );
    assert.equal(res.headers['access-control-allow-credentials'], 'true');
  });

  test.after(async () => {
    // Teardown hooks complete cleanly
  });
});
