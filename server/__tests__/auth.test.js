import request from 'supertest';
import express from 'express';
import mongoose from 'mongoose';
import { connect, clearDatabase, closeDatabase } from './setup.js';
import User from '../models/User.js';
import authRoutes from '../routes/auth.js';
import { errorHandler } from '../middleware/errorHandler.js';

// Setup express app for testing
const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use(errorHandler);

// Set environment variables for testing
process.env.JWT_SECRET = 'test-secret-key';
process.env.JWT_EXPIRE = '7d';

describe('Authentication API', () => {
    beforeAll(async () => {
        await connect();
    });

    afterEach(async () => {
        await clearDatabase();
    });

    afterAll(async () => {
        await closeDatabase();
    });

    describe('POST /api/auth/register', () => {
        const validUser = {
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123'
        };

        it('should register a new user successfully', async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send(validUser);

            expect(res.statusCode).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.token).toBeDefined();
            expect(res.body.data.name).toBe(validUser.name);
            expect(res.body.data.email).toBe(validUser.email);
            expect(res.body.data.password).toBeUndefined(); // Password should not be returned
        });

        it('should not register user with existing email', async () => {
            // First registration
            await request(app)
                .post('/api/auth/register')
                .send(validUser);

            // Second registration with same email
            const res = await request(app)
                .post('/api/auth/register')
                .send(validUser);

            expect(res.statusCode).toBe(400);
            expect(res.body.success).toBe(false);
            expect(res.body.error).toContain('already exists');
        });

        it('should not register user without required fields', async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send({ email: 'test@example.com' });

            expect(res.statusCode).toBe(400);
        });

        it('should not register user with invalid email', async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send({ ...validUser, email: 'invalid-email' });

            expect(res.statusCode).toBe(400);
        });

        it('should not register user with short password', async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send({ ...validUser, password: '12345' });

            expect(res.statusCode).toBe(400);
        });
    });

    describe('POST /api/auth/login', () => {
        const testUser = {
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123'
        };

        beforeEach(async () => {
            // Create a user before each login test
            await request(app)
                .post('/api/auth/register')
                .send(testUser);
        });

        it('should login with valid credentials', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: testUser.email,
                    password: testUser.password
                });

            expect(res.statusCode).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.token).toBeDefined();
            expect(res.body.data.email).toBe(testUser.email);
        });

        it('should not login with wrong password', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: testUser.email,
                    password: 'wrongpassword'
                });

            expect(res.statusCode).toBe(401);
            expect(res.body.success).toBe(false);
            expect(res.body.error).toBe('Invalid credentials');
        });

        it('should not login with non-existent email', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'nonexistent@example.com',
                    password: testUser.password
                });

            expect(res.statusCode).toBe(401);
            expect(res.body.success).toBe(false);
        });

        it('should not login without email or password', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({ email: testUser.email });

            expect(res.statusCode).toBe(400);
        });
    });

    describe('GET /api/auth/me', () => {
        let authToken;
        const testUser = {
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123'
        };

        beforeEach(async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send(testUser);
            authToken = res.body.token;
        });

        it('should get current user with valid token', async () => {
            const res = await request(app)
                .get('/api/auth/me')
                .set('Authorization', `Bearer ${authToken}`);

            expect(res.statusCode).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.email).toBe(testUser.email);
            expect(res.body.data.name).toBe(testUser.name);
        });

        it('should not get user without token', async () => {
            const res = await request(app)
                .get('/api/auth/me');

            expect(res.statusCode).toBe(401);
            expect(res.body.success).toBe(false);
        });

        it('should not get user with invalid token', async () => {
            const res = await request(app)
                .get('/api/auth/me')
                .set('Authorization', 'Bearer invalid-token');

            expect(res.statusCode).toBe(401);
        });
    });

    describe('PUT /api/auth/preferences', () => {
        let authToken;
        const testUser = {
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123'
        };

        beforeEach(async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send(testUser);
            authToken = res.body.token;
        });

        it('should update user preferences', async () => {
            const res = await request(app)
                .put('/api/auth/preferences')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    theme: 'dark',
                    defaultView: 'calendar',
                    notifications: false
                });

            expect(res.statusCode).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.preferences.theme).toBe('dark');
            expect(res.body.data.preferences.defaultView).toBe('calendar');
            expect(res.body.data.preferences.notifications).toBe(false);
        });

        it('should not update preferences without auth', async () => {
            const res = await request(app)
                .put('/api/auth/preferences')
                .send({ theme: 'dark' });

            expect(res.statusCode).toBe(401);
        });
    });
});
