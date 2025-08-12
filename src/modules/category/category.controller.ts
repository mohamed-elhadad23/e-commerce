import { Controller, Post, Body, UseInterceptors, UploadedFile, UsePipes, ValidationPipe, Patch, Param, Get, Query } from '@nestjs/common';
import { CategoryService } from './category.service';
import { Auth } from 'src/common/decorators/Auth.decorator';
import { RoleTypes, UserDocument } from 'src/DB/model/User.model';
import { User } from 'src/common/decorators/user.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { localMulterOptions, validationFile } from 'src/common/multer/local.multer.options';
import { cloudMulterOptions } from 'src/common/multer/cloud.multer.options ';
import { CreateCategoryDTO } from './dto/create.dto';
import { MulterValidationInterceptor } from 'src/common/multer/multer-validation.interceptor';
import { CategoryDTO, CategoryFilterQueryDTO, UpdateCategoryDTO } from './dto/ubdate.dto';
import { Types } from 'mongoose';

@UsePipes(new ValidationPipe({whitelist:true}))
@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

@UseInterceptors(
  FileInterceptor(
    'file',
    cloudMulterOptions({
  validation:validationFile.image,
  fileSize:1024*1024,
}),
),
new MulterValidationInterceptor('file')
)
@Auth([RoleTypes.admin])
@Post()
create(
  @User() user: UserDocument,
  @Body() body: CreateCategoryDTO,
  @UploadedFile() file: Express.Multer.File,
) {
 
  return this.categoryService.create(user._id, body, file);

}


@UseInterceptors(
  FileInterceptor(
    'file',
    cloudMulterOptions({
  validation:validationFile.image,
  fileSize:1024*1024,
}),
),
 new MulterValidationInterceptor('file')
)
@Auth([RoleTypes.admin])
@Patch(":categoryId")
update(
  @Param() params: CategoryDTO,
  @Body() body?: UpdateCategoryDTO,
  @UploadedFile() file?: Express.Multer.File,
) {
  return this.categoryService.update(params.categoryId, body, file);
  }


  @Get()
  find(
    @Query() query: CategoryFilterQueryDTO,
  ) {
    return this.categoryService.find(query);
  }

  //   @Get(':categoryId')
  //   findOne(@Param() parmas:CategoryDTO){

   
  //   return this.categoryService.findOne(params.categoryId);
    
  // }

}
