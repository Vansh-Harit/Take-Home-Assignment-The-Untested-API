const taskService = require('../src/services/taskService');

describe('taskService', () => {
  beforeEach(() => taskService._reset());

  test('creates a task with defaults and generated metadata', () => {
    const task = taskService.create({ title: 'Write tests' });

    expect(task).toMatchObject({
      title: 'Write tests',
      description: '',
      status: 'todo',
      priority: 'medium',
      dueDate: null,
      completedAt: null,
      assignee: null,
    });
    expect(task.id).toEqual(expect.any(String));
    expect(task.createdAt).toEqual(expect.any(String));
  });

  test('finds, updates, and removes a task', () => {
    const task = taskService.create({ title: 'Initial title' });

    expect(taskService.findById(task.id)).toEqual(task);
    expect(taskService.update(task.id, { title: 'Updated title', priority: 'high' }))
      .toMatchObject({ title: 'Updated title', priority: 'high' });
    expect(taskService.remove(task.id)).toBe(true);
    expect(taskService.findById(task.id)).toBeUndefined();
    expect(taskService.remove(task.id)).toBe(false);
  });

  test('filters tasks by an exact status', () => {
    const todo = taskService.create({ title: 'Todo', status: 'todo' });
    taskService.create({ title: 'Done', status: 'done' });

    expect(taskService.getByStatus('todo')).toEqual([todo]);
    expect(taskService.getByStatus('do')).toEqual([]);
  });

  test('paginates from the first task when page is one', () => {
    const first = taskService.create({ title: 'First' });
    const second = taskService.create({ title: 'Second' });
    taskService.create({ title: 'Third' });

    expect(taskService.getPaginated(1, 2)).toEqual([first, second]);
    expect(taskService.getPaginated(2, 2)).toHaveLength(1);
  });

  test('marks a task done and assigns a user', () => {
    const task = taskService.create({ title: 'Release', priority: 'high' });
    const completed = taskService.completeTask(task.id);

    expect(completed).toMatchObject({
      status: 'done',
      priority: 'high',
      completedAt: expect.any(String),
    });
    expect(taskService.assignTask(task.id, 'Vansh')).toMatchObject({ assignee: 'Vansh' });
    expect(taskService.assignTask('missing-id', 'Vansh')).toBeNull();
  });

  test('calculates status and overdue counts', () => {
    taskService.create({ title: 'Overdue', dueDate: '2020-01-01T00:00:00.000Z' });
    taskService.create({ title: 'In progress', status: 'in_progress' });
    taskService.create({ title: 'Done', status: 'done', dueDate: '2020-01-01T00:00:00.000Z' });

    expect(taskService.getStats()).toEqual({ todo: 1, in_progress: 1, done: 1, overdue: 1 });
  });
});
