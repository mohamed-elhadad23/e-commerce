import { Field, ID, ObjectType } from "@nestjs/graphql";
import { Types } from "mongoose";
import { IProduct } from "../product.interface";
import { OneUserResponse } from "src/modules/user/entities/user.entity";
import { IUser } from "src/modules/user/user.interface";

@ObjectType()
export class OneProductResponse implements Partial<IProduct> {
  @Field(() => ID)
  _id: Types.ObjectId;

  @Field(() => String)
  name: string;
 
  @Field(() => ID)
  categoryId?: Types.ObjectId 
 
  @Field(() => [String])
  colors?: string[];

  @Field(() => Date)
  createdAt?: Date;

  @Field(() => OneUserResponse)
  createdBy?: IUser
}