import { OmitType, PartialType , } from "@nestjs/mapped-types";
import { IsMongoId, IsNumber, IsOptional, IsPositive, IsString, MinLength } from "class-validator";
import { Types } from "mongoose";
import { CreateProductDTO } from "./create.dto";
import { QueryFilterDTO } from "src/common/dto/query.filter.dto";
import { Type } from "class-transformer";


export class ProductIdDTO {
@IsMongoId()
productId: Types.ObjectId;
}

export class UppdateProdectDTO extends PartialType(CreateProductDTO) {}


export class findProductFilter extends QueryFilterDTO{

    @IsString()
    @MinLength(1)
    @IsOptional()
    name?:string

    @Type(()=>Number)
    @IsNumber()
    @IsPositive()
    @IsOptional()
    minPrice?:number

    
    @Type(()=>Number)
    @IsNumber()
    @IsPositive()
    @IsOptional()
    maxPrice?:number

    @Type(()=>Number)
    @IsNumber()
    @IsPositive()
    @IsOptional()
    stock?:number

    @IsMongoId()
    @IsOptional()
    categoryId?:string
}

