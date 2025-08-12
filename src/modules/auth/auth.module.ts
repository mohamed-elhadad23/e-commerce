import { Module } from "@nestjs/common";
import { AuthenticationController } from "./auth.controller";
import { AuthenticationsService } from "./auth.service";
import { UserModel } from "src/DB/model/User.model";
import { UserRepositoryService } from "src/DB/repository/User.repository.service";
import { JwtService } from "@nestjs/jwt";
import { TokenService } from "src/common/service/token.service";

@Module({
    imports:[],
    controllers:[AuthenticationController],
    providers:[AuthenticationsService , ],


})
export class AuthenticationModule{}


