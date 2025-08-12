import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { CartRepositoryService } from 'src/DB/repository/Cart.repository.service';
import { CartModel } from 'src/DB/model/Cart.model';
import { ProductModel } from 'src/DB/model/Product.model';
import { ProductRepositoryService } from 'src/DB/repository/Product.repository.service';
import { OrderRepositoryService } from 'src/DB/repository/Oreder.repository.service';
import { CartService } from '../cart/cart.service';
import { PaymentService } from 'src/common/service/payment.service';
import { RealtimeGateway } from '../gateway/gateway';
import { OrderResolver } from './order.resolver';
import { OrderModel } from 'src/DB/model/Order.model';

@Module({
  imports: [CartModel, ProductModel, OrderModel],
  controllers: [OrderController],
  providers: [
    OrderService,
     CartRepositoryService,
     ProductRepositoryService,
     OrderRepositoryService,
     CartService,
     PaymentService,
     RealtimeGateway,
     OrderResolver,
    ],
})
export class OrderModule {}
