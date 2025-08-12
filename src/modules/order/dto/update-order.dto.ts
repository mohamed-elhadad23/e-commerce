import { PartialType } from '@nestjs/mapped-types';
import { CreateOrderDto } from './create-order.dto';
import { Field, InputType } from '@nestjs/graphql';
import { IsOptional, IsString, MinLength } from 'class-validator';
import { OrderService } from '../order.service';
import { OrderStatus } from '../order.interface';

export class UpdateOrderDto extends PartialType(CreateOrderDto) {}

@InputType()
export class filterOrderDto{
    @Field(() => String,{nullable:true})
    @IsString()
    @MinLength(3)
    @IsOptional()
    status?: OrderStatus
}