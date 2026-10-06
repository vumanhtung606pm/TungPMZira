import cors from "cors";
import express from "express";
import healthRouter from "./routes/health.routes.js";
import userRouter from "./routes/user.routes.js";
import { loggerMiddleware } from "./middleware/logger.middleware.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import projectRouter from "./routes/project.routes.js";
import taskRouter from "./routes/task.routes.js";
import authRouter from "./routes/auth.routes.js";
import { authMiddleware } from "./middleware/auth.middleware.js";

const app = express();

app.use(
  cors({
    origin: "http://localhost:3000",
  })
);

app.use(express.json());

app.use(loggerMiddleware);
app.use(healthRouter);
app.use(userRouter);
app.use(authRouter);

app.use(authMiddleware);
app.use(projectRouter);
app.use(taskRouter);

app.use(errorMiddleware);

export default app;
