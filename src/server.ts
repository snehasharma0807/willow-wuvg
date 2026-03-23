import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import routes from './routes';
import { logger } from './utils/logger';

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/', routes);

app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT} in ${process.env.NODE_ENV ?? 'development'} mode`);
});

export default app;
