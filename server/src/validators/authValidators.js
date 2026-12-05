import { z } from "zod";

const requiredText = ()=> z.string({error: "is required"}).trim();

export const registerSchema = z.object({
    fullName: requiredText().min(3,"must be at least 3 characters").max(100),
    email: requiredText().toLowerCase().pipe(z.string("must be valid email")),
    phoneNumber: requiredText().regex(/^\+91[6-9]\d{9}$/,"must be an Indian mobile number like +919876543210",),
    password: z.string({error: "is required"})
    .min(8,"must be at least 8 characters")
    .max(12,"at most 12 characters"),
});

export const loginSchema = z.object({
    email:requiredText().toLowerCase().pipe(z.string("must be valid email")),
    password:z.string({error: "is required"}).min(1, "is required"),
})