import express, { application } from "express";
import dotenv from "dotenv";
import connectDB from "./config/dbConfig.js";
import authRoutes from "./routes/authRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import savedJobRoutes from "./routes/savedJobRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import cors from "cors";
dotenv.config();

const app = express();const PORT = process.env.PORT || 5000;app.use(express.json());
app.use(express.urlencoded({ extended: true }));
connectDB();

app.get("/", (req, res) => {
  res.status(200).json({
    msg: "WELCOME TO JOBPORTAL API 1.0",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/jobs",jobRoutes)
app.use("/api/applications",applicationRoutes)
app.use("/api/users",userRoutes)

app.use("/api/resume", resumeRoutes);

app.use("/api/saved-jobs", savedJobRoutes);

app.use("/api/stats", statsRoutes);
app.use("/api/admin", adminRoutes);
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
});
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.listen(PORT, () => {
  console.log(`Server is running at port ${PORT}`);
});
