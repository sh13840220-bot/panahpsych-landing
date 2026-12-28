// Isolated development preview. No gateway traffic or uploaded document content.
import { createServer } from 'vite';
import { roles, workshops } from './workshop-db.mjs';
const { db, call, create, pay, upload, event } = await workshops();
const owner = crypto.randomUUID();
await db.query('insert into auth.users values ($1)', [owner]);
await db.query("insert into psychologists values ($1,'مدرس نمونه','test','active')", [owner]);
for (const [i, title] of [
  'گفت‌وگوی مؤثر در رابطه',
  'مدیریت استرس در محیط کار',
  'آشنایی با بازی‌درمانی',
  'ذهن‌آگاهی در زندگی روزمره',
].entries()) {
  const id = await create(
    owner,
    {
      title,
      method: 'paid',
      online: i !== 1,
      location: i === 1 ? 'شیراز، نشانی آزمایشی' : 'https://example.org/class',
      description: [
        'تمرین شنیدن فعال و بیان نیازها در موقعیت‌های روزمره.',
        'بررسی موقعیت‌های دشوار شغلی و تمرین مدیریت استرس در شیراز.',
        'شناخت ابزارهای بازی‌درمانی با تمرین‌های گروهی.',
        'تمرین توجه به لحظهٔ حال در فعالیت‌های روزمره.',
      ][i],
      starts: new Date(Date.now() + 86400000 * (i + 4)).toISOString(),
      price: [0, 350000, 500000, 120000][i],
      capacity: 12 + i * 4,
    },
    200000,
  );
  await pay(owner, (await event(owner, id)).order.id);
}
const sample = await create(roles.teacher, { price: 800000, lessons: 2 });
const profile = (await event(roles.student, sample)).profile;
await pay(roles.student, await call(roles.student, 'workshop_join', sample, JSON.stringify(profile), 800000));
const actions = {
  finance: (u, p) => call(u, 'workshop_finance', p.wid, p.management),
  action: (u, p) => call(u, 'workshop_action', p.kind, p.target, JSON.stringify(p.details)),
  home: (u, p) => call(u, 'workshop_home', p.wid),
  create: (u, p) => create(u, p.draft, p.quoted, p.request_id),
  join: (u, p) => call(u, 'workshop_join', p.wid, JSON.stringify(p.consent), p.quoted),
  payment: (u, p) => (p.check ? { zibal: true, digipay: true } : pay(u, p.oid, p.provider)),
  admin: (u) => call(u, 'workshop_admin'),
  fulfill: (u, p) => call(u, 'workshop_fulfill', p.wid),
  review: (u, p) => call(u, 'workshop_review', p.applicant, p.submitted, p.approve),
  upload: (u, p) => upload(u, p.path.replace(/^[^/]+/, u)),
  apply: (u, p) =>
    call(
      u,
      'workshop_apply',
      p.full_name,
      p.license_no,
      p.education,
      p.identity_file.replace(/^[^/]+/, u),
      p.degree_file.replace(/^[^/]+/, u),
    ),
};
const server = await createServer({
  server: {
    host: '127.0.0.1',
    port: 5183,
    strictPort: true,
    headers: { 'Content-Security-Policy': "connect-src 'self' ws://127.0.0.1:5183" },
  },
  plugins: [
    {
      name: 'workshop-demo',
      transformIndexHtml() {
        return [{ tag: 'meta', attrs: { name: 'workshop-demo', content: 'true' } }];
      },
      configureServer(vite) {
        vite.middlewares.use('/__workshops', async (req, res) => {
          if (req.method !== 'POST' || req.headers.origin !== 'http://127.0.0.1:5183') {
            res.writeHead(403);
            res.end();
            return;
          }
          try {
            let body = '';
            for await (const part of req) {
              body += part;
              if (body.length > 50000) throw Error('size');
            }
            const { role, action, params } = JSON.parse(body);
            if (!Object.hasOwn(actions, action)) throw Error('unknown');
            const data = await actions[action](roles[role] || null, params);
            res.end(JSON.stringify({ data }));
          } catch (e) {
            res.end(JSON.stringify({ error: e.message }));
          }
        });
      },
    },
  ],
});
await server.listen();
console.log('http://127.0.0.1:5183/workshops');
