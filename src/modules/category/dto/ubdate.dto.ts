import { PartialType } from "@nestjs/mapped-types";
import { CreateCategoryDTO } from "./create.dto";
import { IsMongoId, IsOptional, IsString, MinLength } from "class-validator";
import { Types } from "mongoose";
import { QueryFilterDTO } from "src/common/dto/query.filter.dto";

export class UpdateCategoryDTO extends PartialType(CreateCategoryDTO){

}
export class CategoryDTO{
   @IsMongoId()
   categoryId:Types.ObjectId 
}

export class CategoryFilterQueryDTO extends QueryFilterDTO{
   @IsString()
   @MinLength(1)
   @IsOptional()
   name?:string
}