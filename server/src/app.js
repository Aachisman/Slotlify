import express from 'express';
import cors from 'cors';
import config from './config.js';
import router from './routes/healthRoutes.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

app.use(cors({origin: config.corsOrigin}));
app.use(express.json());

app.use("/api/health", router);
app.use(notFound);
app.use(errorHandler);

export default app;