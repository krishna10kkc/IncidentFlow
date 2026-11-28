import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../server.js';
import User from '../models/User.js';
import Incident from '../models/Incident.js';

let mongoServer;

test.before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test_jwt_secret_key_2026_incidentflow';
  
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  await mongoose.connect(uri);
});

test.after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

test.describe('IncidentFlow Comprehensive REST API Test Suite', () => {
  let adminToken = '';
  let technicianToken = '';
  let reporterToken = '';
  let technicianId = '';
  let createdIncidentId = '';

  test('GET / should return 200 and root status message', async () => {
    const res = await request(app).get('/');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.message, 'IncidentFlow API is running successfully');
    assert.equal(res.body.database, 'Connected');
  });

  test('GET /api/health should return 200 when database is connected', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'healthy');
    assert.equal(res.body.service, 'IncidentFlow API');
    assert.equal(res.body.database.connected, true);
  });

  test('POST /api/auth/register should register initial admin account', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'System Administrator',
      email: 'admin.test@incidentflow.io',
      password: 'AdminPassword123!',
      department: 'Executive',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.role, 'admin'); // First user is promoted to admin
    assert.ok(res.body.data.token);
    adminToken = res.body.data.token;
  });

  test('POST /api/auth/register should register technician account', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'John Technician',
      email: 'tech.test@incidentflow.io',
      password: 'TechPassword123!',
      role: 'technician',
      department: 'IT Hardware',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.role, 'technician');
    technicianToken = res.body.data.token;
    technicianId = res.body.data.user._id;
  });

  test('POST /api/auth/register should register reporter account', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice Reporter',
      email: 'reporter.test@incidentflow.io',
      password: 'ReporterPassword123!',
      role: 'reporter',
      department: 'Finance',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.role, 'reporter');
    reporterToken = res.body.data.token;
  });

  test('POST /api/auth/login with valid credentials should succeed', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin.test@incidentflow.io',
      password: 'AdminPassword123!',
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.token);
  });

  test('POST /api/auth/login with invalid password should fail with 401', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin.test@incidentflow.io',
      password: 'WrongPassword!',
    });

    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  test('GET /api/auth/me should return current user when authenticated', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.data.user.email, 'admin.test@incidentflow.io');
  });

  test('GET /api/auth/me should return 401 without token', async () => {
    const res = await request(app).get('/api/auth/me');
    assert.equal(res.status, 401);
  });

  test('POST /api/incidents should create a new incident report', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${reporterToken}`)
      .send({
        title: 'Network Switch Failure in Room 204',
        description: 'Complete connectivity outage in marketing department. Switch LED blinking red.',
        category: 'Network',
        priority: 'High',
        location: 'Building B - 2nd Floor Room 204',
        tags: ['network', 'switch'],
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.match(res.body.data.incidentId, /^INC-\d{4}-\d{4}$/);
    assert.equal(res.body.data.status, 'Open');
    createdIncidentId = res.body.data._id;
  });

  test('GET /api/incidents should retrieve paginated incidents', async () => {
    const res = await request(app)
      .get('/api/incidents?page=1&limit=10')
      .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.length >= 1);
    assert.ok(res.body.pagination);
  });

  test('PATCH /api/incidents/:id/assign should assign technician (Admin only)', async () => {
    const res = await request(app)
      .patch(`/api/incidents/${createdIncidentId}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        technicianId,
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'Assigned');
    assert.equal(res.body.data.assignedTo._id.toString(), technicianId.toString());
  });

  test('PATCH /api/incidents/:id/assign should be forbidden for regular reporter (403)', async () => {
    const res = await request(app)
      .patch(`/api/incidents/${createdIncidentId}/assign`)
      .set('Authorization', `Bearer ${reporterToken}`)
      .send({
        technicianId,
      });

    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
  });

  test('PATCH /api/incidents/:id/accept should allow technician to accept an incident', async () => {
    // Create an unassigned incident first
    const createRes = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${reporterToken}`)
      .send({
        title: 'Unassigned Test Incident for Acceptance',
        description: 'Testing technician claim and self-assignment flow.',
        category: 'Electrical',
        priority: 'Medium',
        location: 'Room 101',
      });

    const unassignedId = createRes.body.data._id;

    const acceptRes = await request(app)
      .patch(`/api/incidents/${unassignedId}/accept`)
      .set('Authorization', `Bearer ${technicianToken}`);

    assert.equal(acceptRes.status, 200);
    assert.equal(acceptRes.body.success, true);
    assert.equal(acceptRes.body.data.status, 'In Progress');
    assert.equal(acceptRes.body.data.assignedTo._id.toString(), technicianId.toString());
  });

  test('PATCH /api/incidents/:id/status should update status to In Progress (Technician)', async () => {
    const res = await request(app)
      .patch(`/api/incidents/${createdIncidentId}/status`)
      .set('Authorization', `Bearer ${technicianToken}`)
      .send({
        status: 'In Progress',
        resolutionNotes: 'Technician has arrived at room 204 with replacement switch.',
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.status, 'In Progress');
  });

  test('PATCH /api/incidents/:id/status should reject invalid lifecycle transition', async () => {
    // Attempting an invalid jump or invalid state
    const res = await request(app)
      .patch(`/api/incidents/${createdIncidentId}/status`)
      .set('Authorization', `Bearer ${technicianToken}`)
      .send({
        status: 'InvalidStatusXYZ',
      });

    assert.equal(res.status, 400);
  });

  test('POST /api/incidents/:id/comments should add comment to incident', async () => {
    const res = await request(app)
      .post(`/api/incidents/${createdIncidentId}/comments`)
      .set('Authorization', `Bearer ${reporterToken}`)
      .send({
        content: 'Thank you for the quick response! Marketing team has meeting at 2 PM.',
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.content, 'Thank you for the quick response! Marketing team has meeting at 2 PM.');
  });

  test('GET /api/incidents/:id/activity should return audit trail timeline', async () => {
    const res = await request(app)
      .get(`/api/incidents/${createdIncidentId}/activity`)
      .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.length >= 2); // Created, Assigned, Status changed
  });

  test('GET /api/dashboard/stats should return summary and distributions', async () => {
    const res = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.summary);
    assert.ok(res.body.data.summary.total >= 1);
    assert.ok(Array.isArray(res.body.data.priorityDistribution));
    assert.ok(Array.isArray(res.body.data.statusDistribution));
  });

  test('GET /api/dashboard/trends should return trend telemetry', async () => {
    const res = await request(app)
      .get('/api/dashboard/trends')
      .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data));
  });

  test('GET /api/notifications should return current user notifications', async () => {
    const res = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${technicianToken}`);

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data));
  });

  test('GET /api/users should return user list for Admin only', async () => {
    const adminRes = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(adminRes.status, 200);
    assert.ok(adminRes.body.data.length >= 3);

    // Reporter should be blocked (403)
    const reporterRes = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${reporterToken}`);

    assert.equal(reporterRes.status, 403);
  });
});
