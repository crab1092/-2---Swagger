const assert = require('node:assert/strict');
const { ConfigService } = require('@nestjs/config');
const { createApp } = require('../dist/app');

async function main() {
  process.env.PORT = '3399';
  const app = await createApp();
  await app.listen(0, '127.0.0.1');
  const base = 'http://127.0.0.1:' + app.getHttpServer().address().port;

  async function send(method, path, status, body) {
    const response = await fetch(base + path, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    });
    const data = await response.text();
    assert.equal(response.status, status, method + ' ' + path + ': ' + data);
    return data && (response.headers.get('content-type')?.includes('json') ? JSON.parse(data) : data);
  }

  try {
    assert.equal(app.get(ConfigService).get('PORT'), '3399');
    assert.match(await send('GET', '/api', 200), /Swagger UI/i);
    const spec = await send('GET', '/api-json', 200);
    assert.equal(Object.values(spec.paths).flatMap(Object.values).length, 8);
    assert.ok(Object.values(spec.paths).flatMap(Object.values).every(operation => operation.summary && operation.tags.length));
    assert.ok(spec.components.schemas.CreateUserDto.properties.email.example);
    assert.ok(spec.components.schemas.CreateProductDto.properties.price.example);
    await send('POST', '/users', 400, { name: ' ', email: 'invalid' });
    const user = await send('POST', '/users', 201, {
      name: 'New user', email: 'new@example.com', extra: 'removed',
    });
    assert.equal(user.extra, undefined);
    await send('GET', '/users/99999', 404);
    const product = await send('POST', '/products', 201, { name: 'Grinder', price: 20, category: 'Tools' });
    const list = await send('GET', '/products?category=tools', 200);
    assert.deepEqual(list.map(item => item.id), [product.id]);
    const updated = await send('PATCH', '/products/' + product.id, 200, { price: 19.5 });
    assert.equal(updated.name, product.name);
    assert.equal(updated.price, 19.5);
    await send('PATCH', '/products/' + product.id, 400, { price: null });
    await send('DELETE', '/products/' + product.id, 204);
    await send('GET', '/products/' + product.id, 404);
    console.log('KT 2 checks passed');
  } finally {
    await app.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
