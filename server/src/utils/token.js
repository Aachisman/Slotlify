import config from "../config.js";
import jwt from "jsonwebtoken";

export function generateToken(user){
    return jwt.sign({sub:user.id, role:user.role},config.jwtSecret,{expiresIn:config.jwtExpiresIn});
}

export function verifyToken(token){
    return jwt.verify(token, config.jwtSecret);
}