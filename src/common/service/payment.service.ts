import { BadRequestException, Injectable } from "@nestjs/common";
import { Request } from "express";
import { OrderDocument } from "src/DB/model/Order.model";
import { OrderRepositoryService } from "src/DB/repository/Oreder.repository.service";
import { OrderStatus } from "src/modules/order/order.interface";
import Stripe from "stripe";


@Injectable()
export class PaymentService {
    private stripe: Stripe;

    constructor(
        private readonly orderRepositoryService:OrderRepositoryService<OrderDocument>
    ) {
        if (!process.env.STRIPE_SECRET) {
            throw new Error('STRIPE_SECRET is not defined in environment variables');
        }
        this.stripe = new Stripe(process.env.STRIPE_SECRET);
    }

   async checkoutSession({
    customer_email,
    mode = 'payment',
    cancel_url=process.env.CANCEL_URL,
    success_url=process.env.SUCCESS_URL,
    metadata= {},
    line_items,
    discounts=[],
   }:Stripe.Checkout.SessionCreateParams) {
        const session = await this.stripe.checkout.sessions.create({
            customer_email,
            mode,
            cancel_url,
            success_url,
            metadata,
            line_items,
            discounts,
        });

        return session;
    }



    async createCoupon(
        params:Stripe.CouponCreateParams): Promise<Stripe.Response<Stripe.Coupon>>{
        const coupon = await this.stripe.coupons.create(params);

        return coupon;
    }



async webhook(req:Request){
    let body = req.body;
    console.log({body});
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET

if (!endpointSecret) {
  throw new Error('STRIPE_WEBHOOK_SECRET is not defined in environment variables');
}
         
const signature = req.headers['stripe-signature'];

if (!signature) {
  throw new Error('No signature found in request headers');
}
    
const event = this.stripe.webhooks.constructEvent(
  body,
  signature,
  endpointSecret,
);

// شيك عليهorderId
const metadata = event.data.object['metadata'];
if (!metadata) {
  throw new BadRequestException('No metadata found in event data');
}

console.log({event: metadata.orderId});
 
if(event.type !='checkout.session.completed'){
    throw new BadRequestException('Fail to pay')
}



const order= await this.orderRepositoryService.findOne({
    filter:{
        _id: metadata.orderId,
        status:OrderStatus.pending
    },
           })
if (!order) {
  throw new BadRequestException('In-valid order');
}

await this.orderRepositoryService.updateOne({
filter:{
    _id: metadata.orderId,
    status:OrderStatus.pending
},
data:{
    status:OrderStatus.pending,
    paidAt:Date.now(),
}        
       })
return'done'
}



async createPaymentIntent(
    amount:number,currency:string='egp'):
Promise<Stripe.Response<Stripe.PaymentIntent>>{
const paymentMethod= await this.createPaymentMethod()
console.log(paymentMethod)
    const intent = await this.stripe.paymentIntents.create({
amount:amount * 100,
currency,
automatic_payment_methods:{
    enabled:true,
    allow_redirects:'never',    
      },
      payment_method:paymentMethod.id,
    })
    console.log({intent})
    return intent
  }
  

async createPaymentMethod(
    token: string='tok_visa'):Promise<Stripe.Response<Stripe.PaymentMethod>>{

    const paymentMethod = await this.stripe.paymentMethods.create({
        type: 'card',
        card: {
          token,
        },
      });
      return paymentMethod
}


async retrievePaymentIntent(
    id:string):Promise<Stripe.Response<Stripe.PaymentIntent>>{
    const PaymentIntent = await this.stripe.paymentIntents.retrieve(id)
    return PaymentIntent
}

async confirmPaymentIntent(
    id: string): Promise<Stripe.Response<Stripe.PaymentIntent>> {
    const intent = await this.retrievePaymentIntent(id);
    if (!intent) {
        throw new BadRequestException('In-valid intent');
    }
    const paymentIntent = await this.stripe.paymentIntents.confirm(intent.id, {
        payment_method: 'pm_card_visa',
   
    });
    console.log({paymentIntent})

if(paymentIntent.status!='succeeded'){
    throw new BadRequestException('Fail to confirm payment intent')
}


    return paymentIntent;


}


async refund(id: string):Promise<Stripe.Response<Stripe.Refund>>{
    const refund = await this.stripe.refunds.create({
        payment_intent: id,
      
    })
    return refund
}

}
