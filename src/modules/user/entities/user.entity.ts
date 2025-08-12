import { ObjectType, registerEnumType, Field } from "@nestjs/graphql";
import { GenderTypes, RoleTypes } from "src/DB/model/User.model";
import { IUser } from "../user.interface";

 
 registerEnumType(GenderTypes,{
    name:'GenderTypes',
 })

 registerEnumType(RoleTypes,{
    name:'RoleTypes',
 })
 @ObjectType()
 export class OneUserResponse implements Partial<IUser>{
    @Field(() => String)
    firstName: string;
    
    @Field(() => GenderTypes)
    gender: GenderTypes;
    
    @Field(() => String)
    lastName: string;
    
    @Field(() => String)
    password: string;
    
    @Field(() => String, { nullable: true })
    phone?: string;
    
    @Field(() => RoleTypes)
    role: RoleTypes;
    
    @Field(() => String, { nullable: true })
    username?: string;
    
    @Field(() => Date, { nullable: true })
    DOB?: Date;
    
    @Field(() => String, { nullable: true })
    address?: string;
    
    @Field(() => Date, { nullable: true })
    changeCredentialTime?: Date;
    
    @Field(() => Date, { nullable: true })
    confirmEmail?: Date;
    
    @Field(() => String, { nullable: true })
    confirmEmailOTP?: string;
    
    @Field(() => String, { nullable: false })
    email: string;
   
    @Field(() => Date)
    createdAt: Date;
    
    @Field(() => Date, { nullable: true })
    updatedAt?: Date;
 

}