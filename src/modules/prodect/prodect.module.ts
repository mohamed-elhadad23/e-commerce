import { Module } from '@nestjs/common';
import { ProdectService } from './prodect.service';
import { ProdectController } from './prodect.controller';
import { ProductRepositoryService } from 'src/DB/repository/Product.repository.service';
import { CategoryRepositoryService } from 'src/DB/repository/Category.repository.service';
import { CloudService } from 'src/common/multer/cloud.service';
import { CategoryModel } from 'src/DB/model/Category.model';
import { ProductModel } from 'src/DB/model/Product.model';
import { MulterValidationInterceptor } from 'src/common/multer/multer-validation.interceptor';

@Module({
  imports: [CategoryModel, ProductModel],
  controllers: [ProdectController],
  providers: [
    ProdectService,
    ProductRepositoryService,
    CategoryRepositoryService,
    CloudService,
    {
      provide: MulterValidationInterceptor,
      useFactory: () => new MulterValidationInterceptor('image')
    }
  ],
})
export class ProdectModule {}

