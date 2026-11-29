import express from "express";
import cors from "cors";
import "dotenv/config";
import { sessionMiddleware } from "./config/session.js";
import sessionRoutes from "./routes/sessionRoutes.js";
import authRoutes from './routes/authRoutes.js';

const app = express();

const PORT = Number(process.env.PORT) || 5000;

app.use(cors({
    origin: "http://localhost:3000",
    credentials: true
}));

app.use(express.json());
app.use(sessionMiddleware);

app.use("/api/sessions", sessionRoutes);
app.use("/api/auth", authRoutes);


app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});