import { Injectable, NotFoundException } from '@nestjs/common';
import { AddToCartDTO } from './dto/create-cart.dto';
// import { UpdateCartDto } from './dto/update-cart.dto';
import { UserDocument } from 'src/DB/model/User.model';
import { ProductRepositoryService } from 'src/DB/repository/Product.repository.service';
import { ProductDocument } from 'src/DB/model/Product.model';
import { CartRepositoryService } from 'src/DB/repository/Cart.repository.service';
import { CartDocument } from 'src/DB/model/Cart.model';
import { Types } from 'mongoose';
import { ItemIdsDTO } from './dto/update-cart.dto';
import { ICart } from './cart.interface';

@Injectable()
export class CartService {

  constructor(
    private readonly cartRepositoryService: CartRepositoryService<CartDocument>,
    private readonly productRepositoryService: ProductRepositoryService<ProductDocument>
  ) {}

  async addToCart(user: UserDocument, body: AddToCartDTO) :Promise<{message:String}>{
    const product = await this.productRepositoryService.findOne({
      filter: {
        _id: body.productId,
        stock: { $gte: body.quantity },
      },
    });
    
    if (!product) {
      throw new NotFoundException('Invalid product or out of stock');
    }
    
    const cart = await this.cartRepositoryService.findOne({
      filter: { createdBy: user._id },
    });
    
    if (!cart) {
      await this.cartRepositoryService.create({
        createdBy: user._id,
        products: [body]
      });
      return { message: 'Done' };
    }
    let match = false;
    for(const [index,prodect]of cart.products.entries()){
      if(prodect.productId.toString() === body.productId.toString()){
        cart.products[index].quantity = body.quantity;
        match = true;
        break;
      }
    }
    if(!match){
      cart.products.push(body);
    }
    await cart.save();
    return { message: 'Done' };
  }
/////////////////////////////
 



async removeItemsFromCart(user: UserDocument, body: ItemIdsDTO):Promise<{message:String}> {
  const cart = await this.cartRepositoryService.updateOne({
    filter:{createdBy:user._id},
    data:{
      $pull:{
        products:{
          productId:{
            $in:body.productIds
          }
        }
      }
    }
  })
 
 
  return { message: 'Done' };
}
////////////////////////


async clearCart(user: UserDocument):Promise<{message:String}> {
  const cart = await this.cartRepositoryService.updateOne({
    filter:{createdBy:user._id},
    data:{

        products:{}
      
    }
  })
 
 
  return { message: 'Done' };
}
//-----------------



async getCart(user: UserDocument): Promise<{message:String; data:{cart:ICart | null}}> {
  const cart = await this.cartRepositoryService.findOne({
    filter:{createdBy:user._id},
   populate:[{path:'products.productId'}]
  })
 
  return { message: 'Done' ,data:{cart}};
  }
}
