import request from 'supertest';
import express from 'express';
import mongoose from 'mongoose';
import { connect, clearDatabase, closeDatabase } from './setup.js';
import User from '../models/User.js';
import Task from '../models/Task.js';
import authRoutes from '../routes/auth.js';
import taskRoutes from '../routes/tasks.js';
import { errorHandler } from '../middleware/errorHandler.js';

// Setup express app for testing
const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use(errorHandler);

// Set environment variables for testing
process.env.JWT_SECRET = 'test-secret-key';
process.env.JWT_EXPIRE = '7d';

describe('Tasks API', () => {
    let authToken;
    let userId;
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
        // Create and authenticate user
        const res = await request(app)
            .post('/api/auth/register')
            .send(testUser);
        authToken = res.body.token;
        userId = res.body.data.id;
    });

    afterAll(async () => {
        await closeDatabase();
    });

    describe('POST /api/tasks', () => {
        it('should create a new task', async () => {
            const task = {
                title: 'Test Task',
                description: 'This is a test task',
                priority: 'high',
                category: 'Work'
            };

            const res = await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${authToken}`)
                .send(task);

            expect(res.statusCode).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.title).toBe(task.title);
            expect(res.body.data.priority).toBe(task.priority);
            expect(res.body.data.userId).toBeDefined();
        });

        it('should not create task without title', async () => {
            const res = await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ description: 'No title' });

            expect(res.statusCode).toBe(400);
        });

        it('should not create task without authentication', async () => {
            const res = await request(app)
                .post('/api/tasks')
                .send({ title: 'Test Task' });

            expect(res.statusCode).toBe(401);
        });

        it('should create task with all fields', async () => {
            const task = {
                title: 'Complete Task',
                description: 'Full task with all fields',
                priority: 'urgent',
                category: 'Personal',
                tags: ['important', 'deadline'],
                dueDate: '2026-02-15',
                planningType: 'monthly',
                isRecurring: true,
                recurrence: {
                    pattern: 'weekly',
                    interval: 2
                }
            };

            const res = await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${authToken}`)
                .send(task);

            expect(res.statusCode).toBe(201);
            expect(res.body.data.tags).toEqual(task.tags);
            expect(res.body.data.isRecurring).toBe(true);
            expect(res.body.data.recurrence.pattern).toBe('weekly');
        });
    });

    describe('GET /api/tasks', () => {
        beforeEach(async () => {
            // Create some test tasks
            await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ title: 'Task 1', priority: 'high' });

            await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ title: 'Task 2', priority: 'low', status: 'completed' });

            await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ title: 'Task 3', priority: 'medium', category: 'Work' });
        });

        it('should get all tasks for user', async () => {
            const res = await request(app)
                .get('/api/tasks')
                .set('Authorization', `Bearer ${authToken}`);

            expect(res.statusCode).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.length).toBe(3);
            expect(res.body.total).toBe(3);
        });

        it('should filter tasks by priority', async () => {
            const res = await request(app)
                .get('/api/tasks?priority=high')
                .set('Authorization', `Bearer ${authToken}`);

            expect(res.statusCode).toBe(200);
            expect(res.body.data.length).toBe(1);
            expect(res.body.data[0].priority).toBe('high');
        });

        it('should filter tasks by status', async () => {
            const res = await request(app)
                .get('/api/tasks?status=completed')
                .set('Authorization', `Bearer ${authToken}`);

            expect(res.statusCode).toBe(200);
            expect(res.body.data.length).toBe(1);
            expect(res.body.data[0].status).toBe('completed');
        });

        it('should search tasks by title', async () => {
            const res = await request(app)
                .get('/api/tasks?search=Task 1')
                .set('Authorization', `Bearer ${authToken}`);

            expect(res.statusCode).toBe(200);
            expect(res.body.data.length).toBe(1);
        });
    });

    describe('GET /api/tasks/:id', () => {
        let taskId;

        beforeEach(async () => {
            const res = await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ title: 'Single Task' });
            taskId = res.body.data._id;
        });

        it('should get a single task', async () => {
            const res = await request(app)
                .get(`/api/tasks/${taskId}`)
                .set('Authorization', `Bearer ${authToken}`);

            expect(res.statusCode).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.title).toBe('Single Task');
        });

        it('should return 404 for non-existent task', async () => {
            const fakeId = new mongoose.Types.ObjectId();
            const res = await request(app)
                .get(`/api/tasks/${fakeId}`)
                .set('Authorization', `Bearer ${authToken}`);

            expect(res.statusCode).toBe(404);
        });
    });

    describe('PUT /api/tasks/:id', () => {
        let taskId;

        beforeEach(async () => {
            const res = await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ title: 'Original Title', priority: 'low' });
            taskId = res.body.data._id;
        });

        it('should update a task', async () => {
            const res = await request(app)
                .put(`/api/tasks/${taskId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .send({ title: 'Updated Title', priority: 'high' });

            expect(res.statusCode).toBe(200);
            expect(res.body.data.title).toBe('Updated Title');
            expect(res.body.data.priority).toBe('high');
        });

        it('should return 404 for non-existent task', async () => {
            const fakeId = new mongoose.Types.ObjectId();
            const res = await request(app)
                .put(`/api/tasks/${fakeId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .send({ title: 'Updated' });

            expect(res.statusCode).toBe(404);
        });
    });

    describe('DELETE /api/tasks/:id', () => {
        let taskId;

        beforeEach(async () => {
            const res = await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ title: 'Task to Delete' });
            taskId = res.body.data._id;
        });

        it('should delete a task', async () => {
            const res = await request(app)
                .delete(`/api/tasks/${taskId}`)
                .set('Authorization', `Bearer ${authToken}`);

            expect(res.statusCode).toBe(200);
            expect(res.body.success).toBe(true);

            // Verify deletion
            const getRes = await request(app)
                .get(`/api/tasks/${taskId}`)
                .set('Authorization', `Bearer ${authToken}`);

            expect(getRes.statusCode).toBe(404);
        });
    });

    describe('PATCH /api/tasks/:id/status', () => {
        let taskId;

        beforeEach(async () => {
            const res = await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ title: 'Task for Status Update' });
            taskId = res.body.data._id;
        });

        it('should update task status to completed', async () => {
            const res = await request(app)
                .patch(`/api/tasks/${taskId}/status`)
                .set('Authorization', `Bearer ${authToken}`)
                .send({ status: 'completed' });

            expect(res.statusCode).toBe(200);
            expect(res.body.data.status).toBe('completed');
            expect(res.body.data.completedAt).toBeDefined();
        });

        it('should update task status to in-progress', async () => {
            const res = await request(app)
                .patch(`/api/tasks/${taskId}/status`)
                .set('Authorization', `Bearer ${authToken}`)
                .send({ status: 'in-progress' });

            expect(res.statusCode).toBe(200);
            expect(res.body.data.status).toBe('in-progress');
        });
    });

    describe('Data Isolation', () => {
        let user2Token;

        beforeEach(async () => {
            // Create a second user
            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    name: 'User Two',
                    email: 'user2@example.com',
                    password: 'password123'
                });
            user2Token = res.body.token;

            // Create task with first user
            await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ title: 'User 1 Task' });
        });

        it('should not allow user 2 to see user 1 tasks', async () => {
            const res = await request(app)
                .get('/api/tasks')
                .set('Authorization', `Bearer ${user2Token}`);

            expect(res.statusCode).toBe(200);
            expect(res.body.data.length).toBe(0);
        });

        it('should not allow user 2 to access user 1 task by id', async () => {
            // Get user 1's task
            const user1Tasks = await request(app)
                .get('/api/tasks')
                .set('Authorization', `Bearer ${authToken}`);

            const taskId = user1Tasks.body.data[0]._id;

            // Try to access with user 2
            const res = await request(app)
                .get(`/api/tasks/${taskId}`)
                .set('Authorization', `Bearer ${user2Token}`);

            expect(res.statusCode).toBe(404);
        });

        it('should not allow user 2 to update user 1 task', async () => {
            const user1Tasks = await request(app)
                .get('/api/tasks')
                .set('Authorization', `Bearer ${authToken}`);

            const taskId = user1Tasks.body.data[0]._id;

            const res = await request(app)
                .put(`/api/tasks/${taskId}`)
                .set('Authorization', `Bearer ${user2Token}`)
                .send({ title: 'Hacked Title' });

            expect(res.statusCode).toBe(404);
        });

        it('should not allow user 2 to delete user 1 task', async () => {
            const user1Tasks = await request(app)
                .get('/api/tasks')
                .set('Authorization', `Bearer ${authToken}`);

            const taskId = user1Tasks.body.data[0]._id;

            const res = await request(app)
                .delete(`/api/tasks/${taskId}`)
                .set('Authorization', `Bearer ${user2Token}`);

            expect(res.statusCode).toBe(404);

            // Verify task still exists for user 1
            const checkRes = await request(app)
                .get(`/api/tasks/${taskId}`)
                .set('Authorization', `Bearer ${authToken}`);

            expect(checkRes.statusCode).toBe(200);
        });
    });
});
