import { Types } from 'mongoose';
import { IUser } from '../user/user.interface';
import { IProduct } from '../prodect/product.interface';


export enum PaymentMethod  {
  cash="cash",
  card="card",
  }


export enum OrderStatus {
  pending="pending",
  placed="placed",
  onway="on_way",
  delivered="delivered",
  canceled="canceled"
}


export interface IOrderProduct {
  _id?: Types.ObjectId;
  productId: Types.ObjectId | IProduct
  name: string;
  quantity: number;
  unitPrice: number;
  finalPrice: number;
}


export interface IOrderInputs {
  address: string;
  phone: string;
  note?: string;
  paymentMethod:PaymentMethod
  discountAmount?: number;
  discountPercent?: number;
}

export interface IOrder  extends IOrderInputs{
  _id: Types.ObjectId;
  orderId:string
 

  createdBy: Types.ObjectId |IUser;
  updatedBy?: Types.ObjectId | IUser;

  paidAt?:Date
  rejectedReason?:string

  products: IOrderProduct[];

  status: OrderStatus
  subTotal:number
  discountAmount?:number
  finalPrice:number
  intentId?:string
 

  createdAt?: Date;
  updatedAt?: Date;

}
