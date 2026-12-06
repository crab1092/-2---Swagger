import 'reflect-metadata';
import { createApp } from './app';

async function main() {
  const app = await createApp();
  await app.listen(Number(process.env.PORT || 3302), '127.0.0.1');
}

void main();
