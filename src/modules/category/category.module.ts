import { BadRequestException, Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import { MulterModule } from '@nestjs/platform-express';
import { resolve } from 'path';
import { Request } from 'express';
import { diskStorage } from 'multer';
import { CategoryRepositoryService } from 'src/DB/repository/Category.repository.service';
import { CloudService } from 'src/common/multer/cloud.service';
import { MulterValidationInterceptor } from 'src/common/multer/multer-validation.interceptor';
import { MongooseModule } from '@nestjs/mongoose';
import { Category, CategorySchema } from 'src/DB/model/Category.model';
@Module({
  imports: [
    MongooseModule.forFeature([{ name: Category.name, schema: CategorySchema }]),
//     MulterModule.register({
//     storage:diskStorage({
//     destination: (
//       req:Request,
//       fille:Express.Multer.File,
//       callback:Function,
//     )=>{
//       callback(null,resolve('./uploads'))
//     },
//     filename(req:Request,file:Express.Multer.File,callback:Function){
//       callback(null,Date.now()+'_'+ file.originalname)
//     },
//   }),
//   fileFilter: (
//     req:Request,
//     file:Express.Multer.File,
//     callback:Function,
//   )=>{
//     if(!['image/jpeg'].includes(file.mimetype)){
//     return callback(
//       new BadRequestException('In-valid file format'),
//       false,
//     )  
//     }
//     return callback(null,true)
//   },
// }), 
],
  controllers: [CategoryController],
  providers: [CategoryService, CategoryRepositoryService,CloudService],
})
export class CategoryModule {}
