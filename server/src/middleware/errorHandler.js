import config from "../config.js";
import AppError from "../utils/AppError.js";


function errorHandler(err,req,res,_next){
    if(err.type === "entity.parse.failed"){
        return res.status(400).json({error:"Request body is not valid JSON"});
    }

    if(err instanceof AppError){
        return res.status(err.statusCode).json({error:err.message});
    }
    console.error(err);
    res.status(500).json({
    error:"something went wrong on the server",
    ...(config.nodeEnv === "development" && { details : err.message }),
});

}

export default errorHandler;