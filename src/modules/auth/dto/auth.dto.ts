import { IsEmail, IsNotEmpty, IsString, IsStrongPassword, Matches, MaxLength, MinLength, Validate, validate, ValidateIf  } from "class-validator";
import { IsMatchPassword } from "src/common/decorators/password.custom.decorator";

export class  confirmEmailDto{
  @IsEmail()
  email:string;

  @Matches(/^\d{6}$/)
  otp:string

}



export class loginDTO {
  @IsString({message:"please enter your name"})
   userName: string;
   @IsEmail()
     email: string;
     @IsStrongPassword()
     password: string
     }


export class createAccountDto extends loginDTO {
 @IsString({message:"please enter your name"})
 //@IsNotEmpty()
 @MinLength(2)
 @MaxLength(50)
    @ValidateIf((o:createAccountDto)=>{
      return o.password ? true: false
    })
    
    //@Validate(IsMatchPasswordConstraint)

    @IsMatchPassword('password',
      {message:"passwords not equal c-password"})
  confirmPassword: string;
}