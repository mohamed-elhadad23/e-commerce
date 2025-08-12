import { IsNumber, IsPositive } from "class-validator";
import { Types } from "mongoose";


export class AddToCartDTO {
  productId: Types.ObjectId;

  @IsNumber()
  @IsPositive()
  quantity: number;
}
