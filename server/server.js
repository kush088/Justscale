import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';

try {
  await connectDB();
  const app = await createApp();
  app.listen(env.port, () => console.log(`JustScale running at http://localhost:${env.port} (${env.prod ? 'production' : 'development'})`));
} catch (e) {
  console.error('Startup failed:', e.message);
  process.exit(1);
}
