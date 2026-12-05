import pool from '../db/index.js';

export async function gethealth(req, res){
    await pool.query("SELECT 1");
    res.json({status: "ok", message:"Database connected"});
}