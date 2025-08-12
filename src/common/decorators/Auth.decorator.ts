import { RoleTypes } from "src/DB/model/User.model";
import { Roles } from "./roles.decorators";
import {applyDecorators ,UseGuards } from "@nestjs/common";
import { AuthorizationGuard } from "../guard/authorization/authorization.guard";
import { AuthenticationGuard } from "../guard/authentication/authentication.guard";


export function Auth(roles:RoleTypes[]) {
    return applyDecorators(
        Roles(roles),
    UseGuards(AuthenticationGuard, AuthorizationGuard)
)

}