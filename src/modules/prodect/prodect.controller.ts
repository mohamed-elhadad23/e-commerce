import { Body, Controller, Get, Param, Patch, Post, Query, UploadedFiles, UseInterceptors, UsePipes, ValidationPipe } from '@nestjs/common';
import { ProdectService } from './prodect.service';
import { Auth } from 'src/common/decorators/Auth.decorator';
import { RoleTypes, UserDocument } from 'src/DB/model/User.model';
import { User } from 'src/common/decorators/user.decorator';
import { CreateProductDTO } from './dto/create.dto';
import { validate } from 'class-validator';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { cloudMulterOptions } from 'src/common/multer/cloud.multer.options ';
import { validationFile } from 'src/common/multer/local.multer.options';
import { MulterValidationInterceptor } from 'src/common/multer/multer-validation.interceptor';
import { findProductFilter, ProductIdDTO, UppdateProdectDTO } from './dto/update.dto';
import { CacheInterceptor, CacheKey, CacheTTL } from '@nestjs/cache-manager';

@UsePipes(new ValidationPipe({whitelist:true}))
@Controller('prodect')
export class ProdectController {
  constructor(private readonly prodectService: ProdectService) {}

@UseInterceptors(
FileFieldsInterceptor([
{name:'image',maxCount:1},
{name:'gallery',maxCount:3}
],
cloudMulterOptions({ validation:validationFile.image,fileSize:1024*1024*5 }),
  ),
 new MulterValidationInterceptor('image'),
)


  @Auth([RoleTypes.admin])
  @Post()
  create(
    @User()user:UserDocument,
    @Body()body:CreateProductDTO,
@UploadedFiles() 
files: {
  image: Express.Multer.File[]
  ,gallery: Express.Multer.File[]},
){
    return this.prodectService.create(user , body, files);
  }


  @UseInterceptors(
    FileFieldsInterceptor([
    {name:'image',maxCount:1},
    {name:'gallery',maxCount:3},
    ],
    cloudMulterOptions({
       validation:validationFile.image,
       fileSize:1024*1024*5
       }),
      ),
     
    )
    
    
      @Auth([RoleTypes.admin])
      @Patch(":productId")
      update(
        @User()user:UserDocument,
        @Param()params:ProductIdDTO,
        @Body()body:UppdateProdectDTO,
    @UploadedFiles() 
    files: {
      image?: Express.Multer.File[],
      gallery?: Express.Multer.File[]
    },
    ){
        return this.prodectService.update(user ,params.productId, body, files);
      }


     @Get()
     list(
       @Query() query:findProductFilter
    ){
      return this.prodectService.list(query);
      }
     //@CacheTTL(5000)
      //@UseInterceptors(CacheInterceptor)
      @Get("all")
     all(
    ){
      return this.prodectService.all();
      }
      // @CacheKey('events') 
      // @CacheTTL(5)
      @UseInterceptors(CacheInterceptor)
      @Get("test")
      test(){
        return this.prodectService.test();
      }


      @Get('final')
      getFinalData(){
        return this.prodectService.test();
      }
    }
