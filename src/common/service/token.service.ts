import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { JwtPayload } from "jsonwebtoken";
import { Types } from "mongoose";
import { RoleTypes, UserDocument } from "src/DB/model/User.model";
import { UserRepositoryService } from "src/DB/repository/User.repository.service";

export enum TokenTypes {
    access = 'access',
    refresh = 'refresh',
}


export enum BearerTypes {
    System = 'System',
    Bearer = 'Bearer',
}


interface ITokenPayload extends JwtPayload {
    id: Types.ObjectId;
}

interface IGenerateToken {
    payload: ITokenPayload;
    role?:RoleTypes
    type?:TokenTypes;
    expiresIn?: number;
}
interface IVerifyToken {
    authorization: string;
    type?:TokenTypes;
}

@Injectable()
export class TokenService{
    constructor(
        private readonly userRepositoryService:UserRepositoryService<UserDocument>,
        private readonly jwtService:JwtService){}
sign({
    payload,
    type= TokenTypes.access,
    role= RoleTypes.user,
    expiresIn = process.env.EXPIRES_IN ? parseInt(process.env.EXPIRES_IN) : 3600,

}: IGenerateToken) {
const{accessSignature, refreshSignature} = this.getSignature(role);

    return this.jwtService.sign(payload, {
        secret:type === TokenTypes.access ? accessSignature : refreshSignature,
        expiresIn:
        type === TokenTypes.access
        ? expiresIn
        : process.env.EXPIRES_REFRESH_IN ? parseInt(process.env.EXPIRES_REFRESH_IN) : 86400
    })

}
/////////////////////////////////////////////////////////////

async verifyToken({
    authorization,
    type= TokenTypes.access,
}: IVerifyToken) {
try{



    const[bearer, token] = authorization?.split(' ') || [];

    if(!bearer || !token){
        throw new BadRequestException("Missing token")
    }
    const{accessSignature,refreshSignature}=this.getSignature(bearer===BearerTypes.System?RoleTypes.admin:RoleTypes.user);
    
    const decoded = this.jwtService.verify(token, {
        secret:type === TokenTypes.access? accessSignature : refreshSignature,
    })
    
    if(!decoded?.id){
        throw new UnauthorizedException("Unauthorized user")
    }
    const user= await this.userRepositoryService.findOne({filter:{_id: decoded.id}
    })
    if(!user){
        throw new UnauthorizedException("not register")
    }
    
    if(user.changeCredentialTime?.getTime() >=decoded.iat *1000){
        throw new BadRequestException('Expired token')
    
    }
    return user;

}catch(error){
    throw new InternalServerErrorException(error)
}
}
////////////////////////////////////////////////////
private getSignature(role:RoleTypes) :{
    accessSignature:string,
    refreshSignature:string,
} {

    let accessSignature: string = '';
    let refreshSignature: string = '';

    switch(role){
        case RoleTypes.admin:
            accessSignature = process.env.ADMIN_ACCESS_SIGNATURE || 'admin_default_access_key';
            refreshSignature = process.env.ADMIN_REFRESH_SIGNATURE || 'admin_default_refresh_key';
            break
        default:
            accessSignature = process.env.user_ACCESS_SIGNATURE || 'user_default_access_key';
            refreshSignature = process.env.user_REFRESH_SIGNATURE || 'user_default_refresh_key';
            break;
            break
    }

    return {
        accessSignature,
        refreshSignature,
    }
}

}