import request from 'supertest';
import express from 'express';
import mongoose from 'mongoose';
import { connect, clearDatabase, closeDatabase } from './setup.js';
import authRoutes from '../routes/auth.js';
import cycleRoutes from '../routes/cycles.js';
import { errorHandler } from '../middleware/errorHandler.js';

// Setup express app for testing
const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/cycles', cycleRoutes);
app.use(errorHandler);

// Set environment variables for testing
process.env.JWT_SECRET = 'test-secret-key';
process.env.JWT_EXPIRE = '7d';

describe('Planning Cycles API', () => {
    let authToken;
    const testUser = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
    };

    beforeAll(async () => {
        await connect();
    });

    beforeEach(async () => {
        await clearDatabase();
        const res = await request(app)
            .post('/api/auth/register')
            .send(testUser);
        authToken = res.body.token;
    });

    afterAll(async () => {
        await closeDatabase();
    });

    describe('GET /api/cycles/templates', () => {
        it('should return cycle templates', async () => {
            const res = await request(app)
                .get('/api/cycles/templates')
                .set('Authorization', `Bearer ${authToken}`);

            expect(res.statusCode).toBe(200);
            expect(res.body.success).toBe(true);
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.data.length).toBeGreaterThan(0);

            // Check template structure
            const template = res.body.data[0];
            expect(template.name).toBeDefined();
            expect(template.totalUnits).toBeDefined();
            expect(template.cycleType).toBeDefined();
        });
    });

    describe('POST /api/cycles', () => {
        it('should create a new planning cycle', async () => {
            const cycle = {
                name: '52-Week Challenge',
                description: 'A year-long weekly challenge',
                startDate: '2026-01-01',
                endDate: '2026-12-31',
                cycleType: 'weekly',
                totalUnits: 52
            };

            const res = await request(app)
                .post('/api/cycles')
                .set('Authorization', `Bearer ${authToken}`)
                .send(cycle);

            expect(res.statusCode).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.name).toBe(cycle.name);
            expect(res.body.data.totalUnits).toBe(52);
            expect(res.body.data.progress).toBeDefined();
            expect(res.body.data.progress.length).toBe(52);
        });

        it('should initialize progress array correctly', async () => {
            const cycle = {
                name: '30-Day Challenge',
                startDate: '2026-02-01',
                endDate: '2026-03-02',
                cycleType: 'daily',
                totalUnits: 30
            };

            const res = await request(app)
                .post('/api/cycles')
                .set('Authorization', `Bearer ${authToken}`)
                .send(cycle);

            expect(res.statusCode).toBe(201);
            expect(res.body.data.progress.length).toBe(30);
            expect(res.body.data.progress[0].unitNumber).toBe(1);
            expect(res.body.data.progress[0].completed).toBe(false);
            expect(res.body.data.progress[29].unitNumber).toBe(30);
        });

        it('should not create cycle without required fields', async () => {
            const res = await request(app)
                .post('/api/cycles')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ name: 'Incomplete Cycle' });

            expect(res.statusCode).toBe(400);
        });
    });

    describe('GET /api/cycles', () => {
        beforeEach(async () => {
            await request(app)
                .post('/api/cycles')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    name: 'Cycle 1',
                    startDate: '2026-01-01',
                    endDate: '2026-12-31',
                    cycleType: 'weekly',
                    totalUnits: 52
                });

            await request(app)
                .post('/api/cycles')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    name: 'Cycle 2',
                    startDate: '2026-01-01',
                    endDate: '2026-01-31',
                    cycleType: 'daily',
                    totalUnits: 30
                });
        });

        it('should get all cycles for user', async () => {
            const res = await request(app)
                .get('/api/cycles')
                .set('Authorization', `Bearer ${authToken}`);

            expect(res.statusCode).toBe(200);
            expect(res.body.data.length).toBe(2);
        });

        it('should filter by cycle type', async () => {
            const res = await request(app)
                .get('/api/cycles?cycleType=weekly')
                .set('Authorization', `Bearer ${authToken}`);

            expect(res.statusCode).toBe(200);
            expect(res.body.data.length).toBe(1);
            expect(res.body.data[0].cycleType).toBe('weekly');
        });
    });

    describe('PATCH /api/cycles/:id/progress', () => {
        let cycleId;

        beforeEach(async () => {
            const res = await request(app)
                .post('/api/cycles')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    name: 'Test Cycle',
                    startDate: '2026-01-01',
                    endDate: '2026-12-31',
                    cycleType: 'weekly',
                    totalUnits: 52
                });
            cycleId = res.body.data._id;
        });

        it('should mark unit as completed', async () => {
            const res = await request(app)
                .patch(`/api/cycles/${cycleId}/progress`)
                .set('Authorization', `Bearer ${authToken}`)
                .send({ unitNumber: 1, completed: true });

            expect(res.statusCode).toBe(200);
            expect(res.body.data.progress[0].completed).toBe(true);
            expect(res.body.data.progress[0].completedAt).toBeDefined();
        });

        it('should add notes to progress unit', async () => {
            const res = await request(app)
                .patch(`/api/cycles/${cycleId}/progress`)
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    unitNumber: 5,
                    completed: true,
                    notes: 'Great progress this week!'
                });

            expect(res.statusCode).toBe(200);
            expect(res.body.data.progress[4].notes).toBe('Great progress this week!');
        });

        it('should auto-complete cycle when all units done', async () => {
            // Create a small cycle for testing
            const smallCycleRes = await request(app)
                .post('/api/cycles')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    name: 'Small Cycle',
                    startDate: '2026-01-01',
                    endDate: '2026-01-03',
                    cycleType: 'daily',
                    totalUnits: 3
                });
            const smallCycleId = smallCycleRes.body.data._id;

            // Complete all units
            for (let i = 1; i <= 3; i++) {
                await request(app)
                    .patch(`/api/cycles/${smallCycleId}/progress`)
                    .set('Authorization', `Bearer ${authToken}`)
                    .send({ unitNumber: i, completed: true });
            }

            // Get final state
            const res = await request(app)
                .get(`/api/cycles/${smallCycleId}`)
                .set('Authorization', `Bearer ${authToken}`);

            expect(res.body.data.status).toBe('completed');
        });

        it('should return error for invalid unit number', async () => {
            const res = await request(app)
                .patch(`/api/cycles/${cycleId}/progress`)
                .set('Authorization', `Bearer ${authToken}`)
                .send({ unitNumber: 100, completed: true });

            expect(res.statusCode).toBe(400);
            expect(res.body.error).toContain('Invalid unit number');
        });
    });

    describe('PUT /api/cycles/:id', () => {
        let cycleId;

        beforeEach(async () => {
            const res = await request(app)
                .post('/api/cycles')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    name: 'Original Cycle',
                    startDate: '2026-01-01',
                    endDate: '2026-12-31',
                    cycleType: 'weekly',
                    totalUnits: 52
                });
            cycleId = res.body.data._id;
        });

        it('should update cycle status', async () => {
            const res = await request(app)
                .put(`/api/cycles/${cycleId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .send({ status: 'paused' });

            expect(res.statusCode).toBe(200);
            expect(res.body.data.status).toBe('paused');
        });

        it('should update cycle name and description', async () => {
            const res = await request(app)
                .put(`/api/cycles/${cycleId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    name: 'Updated Cycle Name',
                    description: 'New description'
                });

            expect(res.statusCode).toBe(200);
            expect(res.body.data.name).toBe('Updated Cycle Name');
            expect(res.body.data.description).toBe('New description');
        });
    });

    describe('DELETE /api/cycles/:id', () => {
        let cycleId;

        beforeEach(async () => {
            const res = await request(app)
                .post('/api/cycles')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    name: 'Cycle to Delete',
                    startDate: '2026-01-01',
                    endDate: '2026-12-31',
                    cycleType: 'weekly',
                    totalUnits: 52
                });
            cycleId = res.body.data._id;
        });

        it('should delete a cycle', async () => {
            const res = await request(app)
                .delete(`/api/cycles/${cycleId}`)
                .set('Authorization', `Bearer ${authToken}`);

            expect(res.statusCode).toBe(200);

            // Verify deletion
            const getRes = await request(app)
                .get(`/api/cycles/${cycleId}`)
                .set('Authorization', `Bearer ${authToken}`);

            expect(getRes.statusCode).toBe(404);
        });
    });
});
