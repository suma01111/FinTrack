import app from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env } from './config/env.js';

let server;

const startServer = async () => {
  await connectDatabase();
  server = app.listen(env.PORT, () => {
    console.log(`FinTrack API listening on port ${env.PORT}`);
  });
};

const shutdown = async (signal, exitCode = 0) => {
  console.log(`${signal} received. Closing HTTP server.`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
  process.exit(exitCode);
};

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));

process.on('unhandledRejection', (error) => {
  console.error('Unhandled promise rejection:', error);
  void shutdown('UNHANDLED_REJECTION', 1);
});

startServer().catch((error) => {
  console.error('Server startup failed:', error.message);
  void shutdown('STARTUP_FAILURE', 1);
});
