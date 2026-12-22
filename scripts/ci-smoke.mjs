import assert from 'node:assert/strict';

const base = process.env.API_URL || 'http://localhost:3000';

async function request(path, { method = 'GET', body, headers = {} } = {}) {
  const finalHeaders = { ...headers };
  if (body !== undefined) finalHeaders['Content-Type'] = 'application/json';

  const res = await fetch(`${base}${path}`, {
    method,
    headers: finalHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const text = await res.text();
  let json;
  try {
    json = text ? JSON.parse(text) : undefined;
  } catch {
    json = text;
  }

  return { status: res.status, body: json, headers: res.headers };
}

const health = await request('/health');
assert.equal(health.status, 200);
assert.equal(health.headers.get('x-powered-by'), null);
assert.ok(health.headers.get('content-security-policy'));

const created = await request('/api/v1/tasks', {
  method: 'POST',
  body: {
    title: 'CI smoke test task',
    description: 'searchable ci smoke marker',
    priority: 'high',
    status: 'pending',
  },
});
assert.equal(created.status, 201);
const taskId = created.body.data.id;

const list = await request('/api/v1/tasks?search=ci%20smoke%20marker&priority=high');
assert.equal(list.status, 200);
assert.ok(list.body.data.some((task) => task.id === taskId));

const patched = await request(`/api/v1/tasks/${taskId}`, {
  method: 'PATCH',
  body: { title: 'CI smoke test task updated' },
});
assert.equal(patched.status, 200);
assert.equal(patched.body.data.title, 'CI smoke test task updated');

const completed = await request(`/api/v1/tasks/${taskId}/complete`, { method: 'PATCH' });
assert.equal(completed.status, 200);
assert.equal(completed.body.data.status, 'completed');
assert.ok(completed.body.data.completedAt);

const blockedOrigin = await request('/api/v1/tasks', {
  method: 'POST',
  headers: { Origin: 'https://evil.example' },
  body: { title: 'blocked' },
});
assert.equal(blockedOrigin.status, 403);

const deleted = await request(`/api/v1/tasks/${taskId}`, { method: 'DELETE' });
assert.equal(deleted.status, 204);

console.log('To-Do API smoke test passed');
