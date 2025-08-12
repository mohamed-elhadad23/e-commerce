import { Body, Controller, Get, HttpCode, Param, Post, Query, Req, Headers, Redirect, Res, ParseBoolPipe, ValidationPipe, UsePipes, Patch } from "@nestjs/common";
import { Request, Response } from "express";
import { log } from "node:console";
import { AuthenticationsService } from "./auth.service";
import { confirmEmailDto, createAccountDto, loginDTO } from "./dto/auth.dto";
import { CustomValidationPipe} from "src/common/pipes/custom.pipe";
import { CreateSignupDto, signUpSchema } from "./auth.validation.schema";


@UsePipes( new CustomValidationPipe({
  whitelist:true,
  forbidNonWhitelisted:true,
  stopAtFirstError:false
}),)


@Controller('auth')
export class AuthenticationController {
  constructor(private readonly authenticationService: AuthenticationsService) {}



  @Post('signup')
  signup(
    @Body()
     body: CreateSignupDto,
    ): any {
    console.log(body);
    return this.authenticationService.signup(body);
  }

  @Patch('confirm-email')
  confirmEmail(
    @Body()
     body: confirmEmailDto,
    ): any {
    console.log(body);
    return this.authenticationService.confirmEmail(body);
  }

@HttpCode(200)
  @Post('login')
  login(@Body() body:loginDTO) {
  
  return this.authenticationService.login(body);
    
  }
}