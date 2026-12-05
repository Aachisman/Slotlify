import AppError from "../utils/AppError.js";

const validate = (schema)=>{
    return (req, res, next)=>{
        const result = schema.safeParse(req.body ?? {});

        if(!result.success){
            const message = result.error.issues
            .map((issue)=> `${issue.path.join(".")} ${issue.message}`)
            .join("; ");
            throw new AppError(message, 400);
        }

        req.body = result.data;
        next();
    };
}

export default validate;
