import { mkdir, readFile, writeFile, rename, rm } from 'node:fs/promises';
import { createConnection } from 'node:net';
import { dataDir, dataFile, failFile, seedFile } from '../server/paths.ts';

if (!process.argv.includes('--yes')) {
  console.error('Остановите API. Для замены учебных данных: npm run data:reset -- --yes');
  process.exit(1);
}
const running = await new Promise<boolean>((resolve) => {
  const socket = createConnection({ host: '127.0.0.1', port: 5001 });
  socket.once('connect', () => { socket.destroy(); resolve(true); });
  socket.once('error', () => resolve(false));
  socket.setTimeout(1000, () => { socket.destroy(); resolve(true); });
});
if (running) {
  console.error('Порт 5001 занят. Остановите API до сброса.');
  process.exit(1);
}
await mkdir(dataDir, { recursive: true });
await writeFile(dataFile + '.tmp', await readFile(seedFile, 'utf8'));
await rename(dataFile + '.tmp', dataFile);
await rm(failFile, { force: true });
console.log('Сброс: Анна — 2 места утром, Иван — 1 место вечером.');
