import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/main';

describe('UserFlow Backend API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.DB_TYPE = 'sqljs';
    process.env.SWAGGER_ENABLED = 'true';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await configureApp(app);
    await app.init();
  }, 15000);

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/health retorna 200 e headers de segurança Helmet', async () => {
    const res = await request(app.getHttpServer()).get('/api/health').expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('expõe documentação Swagger em /api/docs-json', async () => {
    const res = await request(app.getHttpServer()).get('/api/docs-json').expect(200);
    expect(res.body.openapi).toBeDefined();
    expect(res.body.paths['/api/users']).toBeDefined();
    expect(res.body.paths['/api/auth/login']).toBeDefined();
  });

  it('bloqueia acesso não autenticado a /api/users com 401', async () => {
    await request(app.getHttpServer()).get('/api/users').expect(401);
  });

  it('fluxo completo: registro, login JWT em cookie HttpOnly, criação/status de usuário, grupo, preferências, refresh e logout', async () => {
    const agent = request.agent(app.getHttpServer());

    // 1. Registro com validação (rejeita senha curta)
    await agent
      .post('/api/users/register')
      .send({ name: 'Teste', email: 'invalido', password: '123' })
      .expect(400);

    // 2. Registro válido como Gestor de Acessos
    const regRes = await agent
      .post('/api/users/register')
      .send({
        name: 'Marina Gestora',
        email: 'marina.gestora@userflow.test',
        department: 'Segurança e Plataforma',
        role: 'Gestor de Acessos',
        password: 'SenhaSuperSegura!2026',
      })
      .expect(201);

    expect(regRes.body.email).toBe('marina.gestora@userflow.test');
    expect(regRes.body.senhaHash).toBeUndefined();

    // 3. Login com emissão de cookies HttpOnly
    const loginRes = await agent
      .post('/api/auth/login')
      .send({
        email: 'marina.gestora@userflow.test',
        password: 'SenhaSuperSegura!2026',
      })
      .expect(200);

    expect(loginRes.body.user.name).toBe('Marina Gestora');
    const cookies = loginRes.headers['set-cookie'] as unknown as string[];
    expect(cookies.some((c) => c.startsWith('access_token=') && c.includes('HttpOnly'))).toBe(true);
    expect(cookies.some((c) => c.startsWith('refresh_token=') && c.includes('HttpOnly'))).toBe(true);

    // 4. Consulta usuário autenticado e lista de usuários
    const meRes = await agent.get('/api/auth/me').expect(200);
    expect(meRes.body.email).toBe('marina.gestora@userflow.test');

    const listRes = await agent.get('/api/users').expect(200);
    expect(Array.isArray(listRes.body)).toBe(true);
    expect(listRes.body.length).toBeGreaterThanOrEqual(1);

    // 5. Provisionamento de usuário e alteração de status
    const createdUser = await agent
      .post('/api/users')
      .send({
        name: 'Lucas Ferreira',
        email: 'lucas.ferreira@userflow.test',
        department: 'Operações de TI',
        role: 'Usuário Padrão',
        status: 'Pendente',
        mfaEnabled: true,
      })
      .expect(201);

    const statusRes = await agent
      .patch(`/api/users/${createdUser.body.id}/status`)
      .send({ status: 'Ativo' })
      .expect(200);
    expect(statusRes.body.status).toBe('Ativo');

    // 6. Criação de grupo de acesso
    const groupRes = await agent
      .post('/api/access-groups')
      .send({
        groupName: 'Auditores de Conformidade',
        department: 'Segurança e Plataforma',
        description: 'Inspeção de contas e sessões.',
        accessLevel: 'Auditoria (somente leitura)',
        requireMfa: true,
        users: ['lucas.ferreira@userflow.test'],
      })
      .expect(201);
    expect(groupRes.body.groupName).toBe('Auditores de Conformidade');

    // 7. Preferências de perfil
    const prefRes = await agent
      .put('/api/profile/preferences')
      .send({
        displayName: 'Marina Gestora Silva',
        timezone: 'America/Sao_Paulo',
        weeklyAuditDigest: true,
      })
      .expect(200);
    expect(prefRes.body.displayName).toBe('Marina Gestora Silva');

    // 8. Rotação de Refresh Token e Logout
    await agent.post('/api/auth/refresh').expect(200);
    await agent.post('/api/auth/logout').expect(204);
    await agent.get('/api/auth/me').expect(401);
  });
});
