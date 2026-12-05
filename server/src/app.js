import express from 'express';
import cors from 'cors';
import config from './config.js';
import healthrouter from './routes/healthRoutes.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import serviceRoutes from "./routes/serviceRoutes.js";
import workingHoursRoutes from "./routes/workingHoursRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";


const app = express();

app.use(cors({origin: config.corsOrigin}));
app.use(express.json());

app.use("/api/health", healthrouter);
app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/working-hours", workingHoursRoutes);
app.use("/api/bookings", bookingRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;