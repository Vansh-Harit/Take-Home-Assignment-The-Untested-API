const request = require('supertest');
const app = require('../src/app');
const taskService = require('../src/services/taskService');

describe('Task API', () => {
  beforeEach(() => taskService._reset());

  test('creates and lists tasks', async () => {
    const created = await request(app)
      .post('/tasks')
      .send({ title: 'Write integration tests', priority: 'high' })
      .expect(201);

    expect(created.body).toMatchObject({ title: 'Write integration tests', priority: 'high' });
    const listed = await request(app).get('/tasks').expect(200);
    expect(listed.body).toHaveLength(1);
    expect(listed.body[0].id).toBe(created.body.id);
  });

  test('rejects invalid task creation input', async () => {
    const response = await request(app).post('/tasks').send({ title: '  ', priority: 'urgent' }).expect(400);
    expect(response.body.error).toMatch(/title is required/);
  });

  test('filters and paginates tasks', async () => {
    taskService.create({ title: 'Todo 1', status: 'todo' });
    taskService.create({ title: 'Done', status: 'done' });
    taskService.create({ title: 'Todo 2', status: 'todo' });

    const filtered = await request(app).get('/tasks?status=todo').expect(200);
    expect(filtered.body.map((task) => task.title)).toEqual(['Todo 1', 'Todo 2']);

    const paginated = await request(app).get('/tasks?page=1&limit=2').expect(200);
    expect(paginated.body.map((task) => task.title)).toEqual(['Todo 1', 'Done']);
  });

  test('updates a task and returns 404 for an unknown task', async () => {
    const task = taskService.create({ title: 'Before' });

    const updated = await request(app).put(`/tasks/${task.id}`).send({ title: 'After', status: 'in_progress' }).expect(200);
    expect(updated.body).toMatchObject({ title: 'After', status: 'in_progress' });
    await request(app).put('/tasks/not-found').send({ title: 'No task' }).expect(404);
  });

  test('completes and deletes a task', async () => {
    const task = taskService.create({ title: 'Finish me' });

    const completed = await request(app).patch(`/tasks/${task.id}/complete`).expect(200);
    expect(completed.body).toMatchObject({ status: 'done', completedAt: expect.any(String) });
    await request(app).delete(`/tasks/${task.id}`).expect(204);
    await request(app).delete(`/tasks/${task.id}`).expect(404);
  });

  test('returns task statistics', async () => {
    taskService.create({ title: 'Late task', dueDate: '2020-01-01T00:00:00.000Z' });

    await request(app).get('/tasks/stats').expect(200).expect({ todo: 1, in_progress: 0, done: 0, overdue: 1 });
  });

  test('assigns a task and validates edge cases', async () => {
    const task = taskService.create({ title: 'Assign me' });

    const assigned = await request(app).patch(`/tasks/${task.id}/assign`).send({ assignee: '  Ada Lovelace  ' }).expect(200);
    expect(assigned.body.assignee).toBe('Ada Lovelace');
    await request(app).patch(`/tasks/${task.id}/assign`).send({ assignee: '' }).expect(400);
    await request(app).patch('/tasks/not-found/assign').send({ assignee: 'Ada' }).expect(404);
  });
});
