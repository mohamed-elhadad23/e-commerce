import { Injectable, NestMiddleware } from "@nestjs/common";
import { error } from "console";
import { Request, Response } from "express";


@Injectable()
export class ValidateHeaderMiddelware 
implements NestMiddleware{
    use(req:Request,res:Response,next:(error?:Error|any)=>void){
        console.log('Hi middleware')
        if (req.headers.authorization?.split('')?.length !=2){
           
           res['user']="lol"
            return res.status(401).json({
                message:'Invalid authorization header'
            })
        }
        
        return next()
    }
}
