import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import '../../test/setupDb.js';
import { createApp } from '../../app.js';
import { User } from '../../modules/users/user.model.js';
import { CodingProblem } from '../../modules/coding/codingProblem.model.js';
import { TokenService } from '../../modules/auth/token.service.js';

async function createActor(role = 'student') {
  const shortId = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const user = await User.create({
    email: `${role}_${shortId}@test.com`,
    username: `u_${shortId}`.toLowerCase(),
    passwordHash: 'prehashed_test_only',
    name: `Test ${role}`,
    role,
  });

  return {
    token: TokenService.signAccessToken(user),
    user,
  };
}

describe('Phase 3 API Reliability, Pagination & Security Guardrails', () => {
  const app = createApp();
  let student;
  let contentAdmin;
  let platformAdmin;

  beforeEach(async () => {
    student = await createActor('student');
    contentAdmin = await createActor('contentAdmin');
    platformAdmin = await createActor('platformAdmin');
  });

  it('rejects malformed JSON bodies and invalid ObjectId params with 400 instead of 500', async () => {
    const malformedJsonRes = await request(app)
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "broken');

    expect(malformedJsonRes.status).toBe(400);
    expect(malformedJsonRes.body.error?.code).toBe('INVALID_JSON');

    const badIdRes = await request(app).get('/api/v1/community/not-a-valid-object-id');
    expect(badIdRes.status).toBe(400);
    expect(badIdRes.body.error?.code).toBe('INVALID_ID');
  });

  it('enforces strict file prefix and traversal protection on avatar and academic resource endpoints', async () => {
    const crossNsAvatar = await request(app).get('/api/v1/users/avatar/academic_123_secret.pdf');
    expect(crossNsAvatar.status).toBe(404);

    const traversalAvatar = await request(app).get('/api/v1/users/avatar/..%2F..%2Fpackage.json');
    expect(traversalAvatar.status).toBe(404);

    const crossNsResource = await request(app).get(
      '/api/v1/academics/resources/file/avatar_123.webp'
    );
    expect(crossNsResource.status).toBe(404);
  });

  it('prevents non-string sourceCode payloads from causing a 500 TypeError during code execution', async () => {
    const problem = await CodingProblem.create({
      title: 'Binary Search',
      slug: `binary-search-${Date.now()}`,
      statementMarkdown: 'Locate target index.',
      difficulty: 'easy',
      tags: ['Binary Search'],
      sampleTestCases: [{ input: '1', output: '1' }],
      isPublished: true,
    });

    const res = await request(app)
      .post(`/api/v1/coding/problems/${problem._id}/run`)
      .set('Authorization', `Bearer ${student.token}`)
      .send({
        language: 'python',
        sourceCode: { $ne: null },
      });

    expect(res.status).toBe(400);
    expect(res.body.error?.code).toBe('BAD_REQUEST');
  });

  it('handles cursor pagination boundaries cleanly including empty dataset, partial pages, and invalid cursor', async () => {
    const emptyRes = await request(app).get('/api/v1/coding/problems');
    expect(emptyRes.status).toBe(200);
    expect(emptyRes.body.data).toEqual([]);
    expect(emptyRes.body.pagination).toEqual({
      hasMore: false,
      nextCursor: null,
      limit: 20,
    });

    await CodingProblem.create([
      {
        title: 'Problem One',
        slug: `p1-${Date.now()}`,
        statementMarkdown: 'Body 1',
        difficulty: 'easy',
        tags: ['Array'],
        sampleTestCases: [{ input: '1', output: '1' }],
        isPublished: true,
      },
      {
        title: 'Problem Two',
        slug: `p2-${Date.now()}`,
        statementMarkdown: 'Body 2',
        difficulty: 'medium',
        tags: ['Tree'],
        sampleTestCases: [{ input: '2', output: '2' }],
        isPublished: true,
      },
      {
        title: 'Problem Three',
        slug: `p3-${Date.now()}`,
        statementMarkdown: 'Body 3',
        difficulty: 'hard',
        tags: ['Graph'],
        sampleTestCases: [{ input: '3', output: '3' }],
        isPublished: true,
      },
    ]);

    const page1 = await request(app).get('/api/v1/coding/problems?limit=2');
    expect(page1.status).toBe(200);
    expect(page1.body.data).toHaveLength(2);
    expect(page1.body.pagination.hasMore).toBe(true);
    expect(page1.body.pagination.nextCursor).toBeTruthy();

    const page2 = await request(app).get(
      `/api/v1/coding/problems?limit=2&cursor=${page1.body.pagination.nextCursor}`
    );
    expect(page2.status).toBe(200);
    expect(page2.body.data).toHaveLength(1);
    expect(page2.body.pagination.hasMore).toBe(false);
    expect(page2.body.pagination.nextCursor).toBeNull();

    const seenIds = new Set([...page1.body.data, ...page2.body.data].map(item => item._id));
    expect(seenIds.size).toBe(3);

    const badCursorRes = await request(app).get('/api/v1/coding/problems?cursor=not-valid-cursor');
    expect(badCursorRes.status).toBe(400);
    expect(badCursorRes.body.error?.code).toBe('INVALID_ID');
  });

  it('enforces vertical and horizontal RBAC boundaries on admin and faculty moderation routes', async () => {
    const anonStats = await request(app).get('/api/v1/admin/stats');
    expect(anonStats.status).toBe(401);

    const studentSignals = await request(app)
      .get('/api/v1/assessments/507f1f77bcf86cd799439011/review-signals')
      .set('Authorization', `Bearer ${student.token}`);
    expect(studentSignals.status).toBe(403);

    // contentAdmin allowed on /admin/stats, blocked from platformAdmin-only governance endpoints
    const contentStats = await request(app)
      .get('/api/v1/admin/stats')
      .set('Authorization', `Bearer ${contentAdmin.token}`);
    expect(contentStats.status).toBe(200);

    const contentUsers = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${contentAdmin.token}`);
    expect(contentUsers.status).toBe(403);

    const contentPromote = await request(app)
      .patch(`/api/v1/admin/users/${student.user._id}/role`)
      .set('Authorization', `Bearer ${contentAdmin.token}`)
      .send({ role: 'platformAdmin' });
    expect(contentPromote.status).toBe(403);

    const platformUsers = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${platformAdmin.token}`);
    expect(platformUsers.status).toBe(200);
  });
});
