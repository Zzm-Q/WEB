import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { errorHandler } from './middlewares/error.js';
import routes from './routes/index.js';
import { swaggerSpec } from './swagger.js';

const app = express();
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static('uploads'));
app.use('/api', routes);
app.get('/health', (_, res) => res.json({ status: 'ok' }));
app.use(errorHandler);
export default app;
