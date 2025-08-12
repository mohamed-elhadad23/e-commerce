import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { UserDocument } from 'src/DB/model/User.model';
import { CartRepositoryService } from 'src/DB/repository/Cart.repository.service';
import { CartDocument } from 'src/DB/model/Cart.model';
import { IOrderProduct, OrderStatus, PaymentMethod } from './order.interface';
import { Product, ProductDocument } from 'src/DB/model/Product.model';
import { ProductRepositoryService } from 'src/DB/repository/Product.repository.service';
import { date, number } from 'zod';
import { OrderRepositoryService } from 'src/DB/repository/Oreder.repository.service';
import { OrderDocument } from 'src/DB/model/Order.model';
import { CartService } from '../cart/cart.service';
import { PaymentService } from 'src/common/service/payment.service';
import { Types } from 'mongoose';
import Stripe from 'stripe';
import { Request, request } from 'express';
import { RealtimeGateway } from '../gateway/gateway';

@Injectable()
export class OrderService {
  constructor(
    private readonly cartRepositoryService:CartRepositoryService<CartDocument>,
    private readonly productRepositoryService:ProductRepositoryService<ProductDocument>,
    private readonly orderRepositoryService:OrderRepositoryService<OrderDocument>,
    private readonly cartService:CartService,
    private paymentService:PaymentService,
    private realtimeGateway: RealtimeGateway,
  ) {}
 async create(
  user:UserDocument, 
  body: CreateOrderDto):Promise<{message:string}> {
    const cart= await this.cartRepositoryService.findOne({
      filter:{createdBy:user._id},
    })

    if(!cart?.products?.length){
      throw new BadRequestException('Empty cart')
    }
    let subTotal:number=0
    let products:IOrderProduct[]=[]
    for(const product of cart.products){
      const chekProduct = await this.productRepositoryService.findOne({
        filter:{_id:product.productId,
          stock:{$gte:product.quantity},
        },
      })
      if(!chekProduct){
        throw new BadRequestException('Invalid product or out of stock :: '+product.productId)
      }
      products.push({
       name:chekProduct.name,
       productId:product.productId,
       quantity:product.quantity,
       unitPrice:chekProduct.finalPrice,
       finalPrice:product.quantity*chekProduct.finalPrice
      })
      subTotal += product.quantity*chekProduct.finalPrice
    }
    let finalPrice=subTotal
    if(body.discountPercent){
      finalPrice=Math.floor(
        subTotal-(body.discountPercent/100)*subTotal
      )
    }
    const order = await this.orderRepositoryService.create({
      ...body,
      subTotal,
      finalPrice,
      discountAmount:body.discountPercent,
      products,
      createdBy:user._id,
    })
    let productsStok: {productId: Types.ObjectId; stock: number}[] = [];
   // await this.cartService.clearCart(user)
    for(const product of products){
      const item = await this.productRepositoryService.findOneAndUpdate({
        filter:{_id:product.productId},
        data:{
          $inc:{stock:-product.quantity},
        },
      })
      
      if(item) {
        productsStok.push({
          productId:item._id,
          stock:item.stock,
        })
      }
    }
    this.realtimeGateway.emitStockChanges(productsStok)
    return {message:'Done'}
  }


async checkout(
  user: UserDocument, orderId: Types.ObjectId):Promise<{message:string;data:{ session:Stripe.Response<Stripe.Checkout.Session> }
}>
 {
  const order = await this.orderRepositoryService.findOne({
    filter: {
      _id: orderId,
      createdBy: user._id,
      status: OrderStatus.pending,
      paymentMethod: PaymentMethod.card
    }
  });


  if (!order) {
    throw new BadRequestException('In-valid order');
  }
  let discounts:Stripe.Checkout.SessionCreateParams.Discount[] = []
if(order.discountAmount){
const coupon = await this.paymentService.createCoupon({
 percent_off:order.discountAmount,
 duration:'once',
})
console.log(coupon);
discounts.push({coupon:coupon.id})
}



  const session = await this.paymentService.checkoutSession({
    customer_email: user.email,
    line_items:order.products.map((Product)=>{
  return{
      quantity:Product.quantity,
      price_data:{
        currency:'egp',
        unit_amount:Product.unitPrice*100,
        product_data:{
          name:Product.name,
        }
      }
    }

  
}),
metadata:{
  orderId: orderId as unknown as string,
},
cancel_url:`${process.env.CANCLE_URL}/order/${orderId}`,
success_url:`${process.env.SUCCESS_URL}/order/${orderId}`,
  discounts,
})

const intent = await this.paymentService.createPaymentIntent(
  order.finalPrice,
)
console.log({intent})

await this.orderRepositoryService.updateOne({
  filter:{_id:orderId},
  data:{
    intentId:intent.id,
  }
})

return{message:"Done",data:{session}}

}

async webHook(req:Request){
  return this.paymentService.webhook(req)
  

}
//----------------------------


async cancelOrder(
  user: UserDocument,
   orderId: Types.ObjectId
  ):Promise<{
    message:string;
}>{
  const order = await this.orderRepositoryService.findOne({
    filter: {
      _id: orderId,
      createdBy: user._id,
      $or:[{status:OrderStatus.pending},{status:OrderStatus.placed}],
      paymentMethod: PaymentMethod.card
    }
  });
  if (!order) {
    throw new BadRequestException('In-valid order');
  }

  let refund={} as any
  if(
    order.paymentMethod == PaymentMethod.card && order.status == OrderStatus.placed && order.intentId){
  
//refund
refund = {refundAmount:order.finalPrice,refundDate:Date.now()}
await this.paymentService.refund(order.intentId)
   
  }

await this.orderRepositoryService.updateOne({
  filter: {
    _id: orderId,
  },
  data: {
   status: OrderStatus.canceled,
   ...refund,
   updatedBy: user._id,
  
  }
 })

 for(const product of order.products){
  await this.productRepositoryService.updateOne({
    filter:{_id:product.productId},
    data:{
      $inc:{stock:product.quantity}
    }
  })
 }

return{message:"Done"}

}
//---------------
  async findAll():Promise<any> {
    const orders = await this.orderRepositoryService.find({
      populate:[{path:'createdBy'},
        {path:'products',populate:{path:'productId',
          populate:[{path:'createdBy'}]
        }}
      ]
    })
   //console.log(orders);
    return orders;
  }

  findOne(id: number) {
    return `This action returns a #${id} order`;
  }

  update(id: number, updateOrderDto: UpdateOrderDto) {
    return `This action updates a #${id} order`;
  }

  remove(id: number) {
    return `This action removes a #${id} order`;
  }
}
