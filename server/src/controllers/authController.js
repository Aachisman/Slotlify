import bcrypt from "bcryptjs";
import AppError from "../utils/AppError.js";
import formatUser from"../utils/formatUser.js";
import { generateToken } from "../utils/token.js";
import { createUser, loginUser } from "../models/userModel.js";

export async function register(req,res){
    const { fullName, email, phoneNumber, password } = req.body;
    const passwordHash = await bcrypt.hash(password, 10);

    let user;
    try{
        user = await createUser({fullName, email, phoneNumber, passwordHash});        
    }
    catch(err){
        if (err.code === "23505") {
      if (err.constraint === "users_email_lower_unique") {
        throw new AppError(409, "This email is already registered");
      }
      if (err.constraint === "users_phone_number_key") {
        throw new AppError(409, "This phone number is already registered");
      }
    }
    throw err;
}
res.status(201).json({user: formatUser(user), token:generateToken(user)});
}

export async function login(req,res){
    const { email, password } = req.body;
    const user = await loginUser(email);
    
    const isPasswordValid = user ? await bcrypt.compare(password, user.password_hash) : false;
    
    if(!isPasswordValid){
        throw new AppError(401, "Invalid email or password");
    }

    res.json({user: formatUser(user), token: generateToken(user)});
}

export async function getMe(req,res){
    res.json({user: formatUser(req.user)});
}