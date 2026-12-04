import express from "express";
import cors from "cors";
import "dotenv/config";

const app = express();
app.use(express.json());

const PORT = Number(process.env.PORT) || 4000;
app.use(cors(process.env.CORS_ORIGIN || "http://localhost:5173"));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

app.listen(PORT, ()=>{console.log(`Server is running on ${PORT}`)});