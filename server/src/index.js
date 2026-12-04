import express from "express";
import cors from "cors";
import "dotenv/config";
import pool from "./db/index.js";

const app = express();
app.use(express.json());

const PORT = Number(process.env.PORT) || 4000;
app.use(cors(process.env.CORS_ORIGIN || "http://localhost:5173"));

app.get("/api/health", async(req, res) => {
  try{
    await pool.query("SELECT 1");
    res.json({status: "ok", message:"Database connected"});
  }
  catch(err){
    console.log(err);
    res.status(500).json({status:"error",message:"database connection error"});
  }
});

app.listen(PORT, ()=>{console.log(`Server is running on ${PORT}`)});