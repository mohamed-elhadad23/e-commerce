import { Module } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartController } from './cart.controller';
import { CartModel } from 'src/DB/model/Cart.model';
import { ProductModel } from 'src/DB/model/Product.model';
import { CartRepositoryService } from 'src/DB/repository/Cart.repository.service';
import { ProductRepositoryService } from 'src/DB/repository/Product.repository.service';

@Module({
  imports: [CartModel, ProductModel],
  controllers: [CartController],
  providers: [CartService, CartRepositoryService, ProductRepositoryService],
})
export class CartModule {}
 