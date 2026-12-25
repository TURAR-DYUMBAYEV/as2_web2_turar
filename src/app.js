import express from 'express';
import { requestId } from './middleware/requestId.js';
import { logger } from './middleware/logger.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import infoRouter from './routes/info.routes.js';
import productsRouter from './routes/products.routes.js';

const app = express();

// Without ETag a repeated GET always returns 200, as in Assignment 1, not 304.
app.disable('etag');

app.use(requestId);
app.use(logger);
app.use(express.json());

app.use('/', infoRouter);
app.use('/api/products', productsRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
