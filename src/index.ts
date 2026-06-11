import { createApp } from './app.js';
import { logger } from './lib/logger.js';

const PORT = process.env['PORT'] ? Number(process.env['PORT']) : 3000;

const { app, execSvc } = createApp();

execSvc.start();

const server = app.listen(PORT, () => {
  logger.info({ port: PORT }, 'Server listening');
});

function shutdown() {
  logger.info('Shutting down...');
  execSvc.stop();
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
