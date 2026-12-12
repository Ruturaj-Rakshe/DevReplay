import express from "express";
import cors from "cors";
import "dotenv/config";
import { sessionMiddleware } from "./config/session.js";
import sessionRoutes from "./routes/sessionRoutes.js";
import authRoutes from './routes/authRoutes.js';
import webhookRouter from "./routes/webhookRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import { requireAuth } from "./middlewares/requireAuth.js";
import { csrfProtection } from "./middlewares/csrfProtection.js";
import searchRouter from "./routes/unifiedSearchRoutes.js";
const app = express();

if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

const PORT = Number(process.env.PORT) || 5000;

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true
}));

app.use(express.json());
app.use("/api/webhooks", webhookRouter);

app.use("/api", csrfProtection);
app.use(sessionMiddleware);

app.use("/api/sessions", sessionRoutes);
app.use("/api/blogs", requireAuth, blogRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/search", searchRouter);

const HOST = process.env.NODE_ENV === "production"
    ? "127.0.0.1"
    : "0.0.0.0";

app.listen(PORT, HOST, () => {
    console.log(`Server is running on port ${PORT}`);
});