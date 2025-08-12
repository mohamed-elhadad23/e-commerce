import { Args, Mutation, Query, Resolver } from "@nestjs/graphql";
import { OneOrderResponse } from "./entities/order.entity";
import { OrderService } from "./order.service";
import { filterOrderDto } from "./dto/update-order.dto";
import { UseGuards, UsePipes, ValidationPipe } from "@nestjs/common";
import { AuthenticationGuard } from "src/common/guard/authentication/authentication.guard";
import { Auth } from "src/common/decorators/Auth.decorator";
import { RoleTypes, UserDocument } from "src/DB/model/User.model";
import { User } from "src/common/decorators/user.decorator";

@UsePipes(new ValidationPipe({whitelist:true}))
@Resolver()
export class OrderResolver {
  constructor(private orderService:OrderService){}

  @Query(()=> Number , { description:"hi hi"})
  sayHi(){
    return "mklfiejle"
  }
@Auth([RoleTypes.user])
  @Mutation(()=>OneOrderResponse , {name:"listProducts"})
  list(
    @User()user:UserDocument,
    @Args('filterOrder',{nullable:true}) filterOrderDto?:filterOrderDto
  )
  {
    console.log({user});
    console.log(filterOrderDto);
    return this.orderService.findAll();
  }
}
