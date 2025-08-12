import { Field, ID, ObjectType, registerEnumType } from "@nestjs/graphql";
import { Types } from "mongoose";
import { IOrder, IOrderProduct, OrderStatus, PaymentMethod } from "../order.interface";
import { register } from "module";
import { OneProductResponse } from "src/modules/prodect/entities/prodect.entity";
import { IUser } from "src/modules/user/user.interface";
import { OneUserResponse } from "src/modules/user/entities/user.entity";
import { IProduct } from "src/modules/prodect/product.interface";


registerEnumType(PaymentMethod, { name: 'PaymentMethod' });
registerEnumType(OrderStatus, { name: 'OrderStatus' });


@ObjectType()
export class IOrderProductResponse implements IOrderProduct {
  @Field(() => ID)
  _id?: Types.ObjectId 
  @Field(() => Number, { nullable: false })
  finalPrice: number;
  @Field(() => Number, { nullable: false })
  quantity: number;
  @Field(() => Number, { nullable: false })
  unitPrice: number;
  @Field(() => String)
  name: string;
@Field(() => OneProductResponse)
  productId: IProduct
}


@ObjectType()
export class OneOrderResponse implements IOrder {
  @Field(() => ID)
  _id: Types.ObjectId;

  @Field(() => String)
  address: string;

  @Field(() => String, { nullable: true })
  note?: string;

  @Field(() => Date, { nullable: true })
  createdAt?: Date;

  @Field(() => OneUserResponse)
  createdBy: IUser;

  @Field(() => Number, { nullable: true })
  discountAmount?: number;

  @Field(() => Number, { nullable: false })
  finalPrice: number;

  @Field(() => String, { nullable: true })
  intentId?: string;

  @Field(() => String, { nullable: false })
  orderId: string;

  @Field(() => Date, { nullable: true })
  paidAt?: Date;

  @Field(() => PaymentMethod)
  paymentMethod: PaymentMethod;

  @Field(() => String, { nullable: false })
  phone: string;

  @Field(() => String, { nullable: true })
  rejectedReason?: string;

  @Field(() => OrderStatus)
  status: OrderStatus;

  @Field(() => Number, { nullable: false })
  subTotal: number;

  @Field(() => Date, { nullable: true })
  updatedAt?: Date;

  @Field(() => ID, { nullable: true })
  updatedBy?: Types.ObjectId;

  @Field(() => [IOrderProductResponse])
  products: IOrderProduct[];
}