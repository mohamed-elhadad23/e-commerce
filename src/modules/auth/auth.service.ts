import { BadGatewayException, BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { confirmEmailDto, createAccountDto, loginDTO } from "./dto/auth.dto";
import { CreateSignupDto } from "./auth.validation.schema";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { User, UserDocument } from "src/DB/model/User.model";
import { UserRepositoryService } from "src/DB/repository/User.repository.service";
import { filter } from "rxjs";
import { compareHash, generateHash } from "src/common/security/hash.security";
import { sendEmail } from "src/email/send.email";
import { verifyAccountTemplate } from "src/email/verifyAccount.template";
import { date, string } from "zod";
//import * as jwt from "jsonwebtoken"
import { JwtService } from "@nestjs/jwt";
import { TokenTypes } from "src/common/service/token.service";

@Injectable()
export class AuthenticationsService {
  
  
  constructor(
    private readonly  tokenService:JwtService,
    
    private readonly userRepositoryService:UserRepositoryService<UserDocument>
  ) {}

  async signup(body: CreateSignupDto){
    console.log(body)
const {email, password, username} = body

await this.userRepositoryService.checkDuplicatedAccount({email})
    const otp=this.generateOTP()
   const user= await this.userRepositoryService.create({
    username,
    email,
    password,
    confirmEmailOTP:`${otp}`,
   })
   sendEmail({
    to:email,
    subject:'confirm-email',
    html:verifyAccountTemplate(otp)
   })
return {message:"Done",user}
  }
  async confirmEmail(body:confirmEmailDto): Promise<{message:string}>{
    const {email,otp} = body

    const user = await this.userRepositoryService.findOne({
      filter:{email,confirmEmail:{$exists:false}}
    })
    if(!user){
      throw new NotFoundException('Not foind or already confirmed ')
    }
    if(!compareHash(otp, user.confirmEmailOTP)){
      throw new BadRequestException('In-valid OTP')
    }
    await this.userRepositoryService.updateOne({
      filter:{_id:user._id},
      data:{
        confirmEmail:Date.now(),
        $unset:{
          confirmEmailOTP:0
        }
      }
    })
    return {message:"Done"}
  }
  private generateOTP(){
    return Math.floor(Math.random()*(99999-10000+1)+10000)
  }

  async login(
    body: loginDTO
  ): Promise<{ message: string; 
    data: { token: {accessToken:string;refreshToken:string}} }> {
    console.log({body});
    const { email, password } = body;
    const user = await this.userRepositoryService.findOne({
      filter: { email },
    });
    
    if (!user) {
      throw new NotFoundException('Not register account');
    }
    
    if (!user.confirmEmail) {
      throw new BadGatewayException(
        'Sorry you have to verify your account first',
      );
    }
    
    if (!compareHash(password, user.password)) {
      throw new BadRequestException('In-valid login Data');
    }
    
    const accessToken = this.tokenService.sign({
     role:user.role,
      // payload:user._id.t
      payload:{id:user._id},
      // secret:'bgydwetg',
      // expiresIn:487865,
    })

    const refreshToken = this.tokenService.sign({
      role:user.role,
      type:TokenTypes.refresh,
       payload:{id:user._id},})

    return { message: 'Done', data: { token:{accessToken,refreshToken } } };
  }

}