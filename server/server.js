import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';

async function start() {
  const app = await createApp();
  app.listen(env.port, () => console.log(`JustScale running at http://localhost:${env.port} (${env.prod ? 'production' : 'development'})`));

  await connectDB();
  console.log('MongoDB connected');
}

start().catch((e) => {
  console.error('Startup failed:', e.message);
  process.exit(1);
});