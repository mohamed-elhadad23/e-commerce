import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { UserDocument } from 'src/DB/model/User.model';
import { CreateProductDTO } from './dto/create.dto';
import { CloudService, IAttachment } from 'src/common/multer/cloud.service';
import { CategoryRepositoryService } from 'src/DB/repository/Category.repository.service';
import { CategoryDocument } from 'src/DB/model/Category.model';
import { ProductDocument } from 'src/DB/model/Product.model';
import { ProductRepositoryService } from 'src/DB/repository/Product.repository.service';
import { findProductFilter, UppdateProdectDTO } from './dto/update.dto';
import { FilterQuery, Types } from 'mongoose';
import { queryObjects } from 'v8';
import { date } from 'zod';
import { IProduct } from './product.interface';
import { Ipaginate } from 'src/DB/repository/Database.repository';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

@Injectable()
export class ProdectService {
    constructor(
        @Inject(CACHE_MANAGER)private cacheManager:Cache,
        private readonly cloudService: CloudService,
        private readonly categoryRepositoryService: CategoryRepositoryService<CategoryDocument>,
        private readonly productRepositoryService : ProductRepositoryService<ProductDocument>,
        
    ) {}
    

async test(){
// let name = await this.cacheManager.get('name')

// if(!name){
//     return{message:'Doness', name}
// }
// name = await this.cacheManager.set('name','Elhadad',5000)
    return{message:'Done'}
}
async final(){
    const k = await this.cacheManager.get('events')
    return{message:'Done',k }
}

    
    async create(
        user:UserDocument,
        body:CreateProductDTO,
        files:{
            image:Express.Multer.File[],
            gallery:Express.Multer.File[]
        }
    ){
        const category=await this.categoryRepositoryService.findOne({filter:{_id:body.categoryId}
        })

        if(!category ){
            throw new NotFoundException('In-valid categoryId')           
        }
        const folderId = String(
            Math.floor(Math.random() * (999999-100000+1)+100000)
        )
        let {secure_url,public_id} =  await this.cloudService.uploadFile(
            files.image[0],
            {folder:`${process.env.App_NAME}/categ/${category.folderId}/product/${folderId}`,
        }
        )
        let gallery: IAttachment[] = []
       if(files?.gallery?.length){
        gallery = await this.cloudService.uploadFiles(files.gallery,{
            folder:`${process.env.App_NAME}/categ/${category.folderId}/product/${folderId}/gallery`,
        })
       }

       const finalPrice=this.calculateFinelPrice(body.originalPrice , body.discountPercent)
       const product=await this.productRepositoryService.create({
        ...body,
        image:{
            secure_url,
            public_id,
        },
        gallery,
        folderId,
        finalPrice,
        createdBy:user._id,

       })

        return{message:'Done'}
    }

//------------------------------------------------------
    async update(
        user:UserDocument,
        productId:Types.ObjectId,
        body:UppdateProdectDTO,
        files:{
            image?:Express.Multer.File[],
            gallery?:Express.Multer.File[]
        }
    ){
        const product=await this.productRepositoryService.findOne({
            filter:{_id:productId},
            populate:[{path:'categoryId'}]
        })

        if(!product ){
            throw new NotFoundException('In-valid categoryId')           
        }
        if(body.categoryId){
            const category = await this.categoryRepositoryService.findOne({filter:{_id:body.categoryId}
            })

            if(!category ){
                throw new NotFoundException('In-valid categoryId')
            }
        }
        let image
        if(files?.image?.length){
            let{secure_url,public_id} = await this.cloudService.uploadFile(
                files.image[0],
                {
                    folder:`${process.env.App_NAME}/category/${product.categoryId['folderId']}/product/${product.folderId}`,
            },
            )
            image = {
                secure_url,
                public_id,
            }
        }
        let gallery: IAttachment[] = []
       if(files?.gallery?.length){
        gallery = await this.cloudService.uploadFiles(files.gallery,{
           folder:`${process.env.App_NAME}/category/${product.categoryId['folderId']}/product/${product.folderId}/gallery`,
        })
       }

       let finalPrice:number = product.finalPrice
       if(body.originalPrice || body.discountPercent){
        finalPrice = this.calculateFinelPrice(
            body.originalPrice || product.originalPrice,
            body.discountPercent || product.discountPercent,
        )
       }


       const updateProduct=await this.productRepositoryService.updateOne({
        
        filter:{_id:productId},
        data:{...body,image,gallery,finalPrice,}

       })
       if (updateProduct.modifiedCount && files?.image?.length){
        await this.cloudService.destroyFiles([product.image.public_id])
       }
       if(updateProduct.modifiedCount && files?.gallery?.length && product.gallery?.length

       ){
        const ids = product.gallery.map((ele) => ele.public_id)
        await this.cloudService.destroyFiles(ids)
       }
        return{message:'Done'}
    }
//------------------------------------------------

async list( query:findProductFilter,
  body?:findProductFilter
):Promise<{message:string,data:{product:IProduct[]|[]|Ipaginate<IProduct>}}>{
    
   
   
   let cacheName = 'products'
    if(Object.keys(query)?.length){
        cacheName += JSON.stringify(query)
    }
   
   
   let cachedData = await this.cacheManager.get(cacheName)
   console.log({cachedData,cacheName})
  
    if(cachedData){
        return{message:'Done from cache',
        data:{product: JSON.parse(cachedData as string)}
    }
    }
    
    let filter:FilterQuery<ProductDocument> = {}

if(query?.name){
    filter={
        $or:[
            {name:{$regex:`${query.name}`,$options:`i`}},
            {slug:{$regex:`${query.name}`,$options:`i`}},
        ]
    }
}
if(query.categoryId){
    filter.categoryId = query.categoryId
}

if(query.minPrice||query.maxPrice){    
    let max = query.maxPrice?{$lte:query.maxPrice}:{}
    filter.finalPrice = {$gte:query.minPrice||0,...max}
}
const products = await this.productRepositoryService.find({
    filter,
    select:query.select,
    page:query.page,
    sort:query.sort,
    populate:[{path:'categoryId'}]
})
    const product=await this.productRepositoryService.find({
        filter,
        select:query.select,
        page:query.page,
        sort:query.sort,
        populate:[{path:'categoryId'}]
    })
    await this.cacheManager.set(
        cacheName,
        JSON.stringify(products),60000)
    return{message:'Done',data:{product}}
}

//--------------------------------------------


async all(
    query:findProductFilter = {},
  body?:findProductFilter
):Promise<{message:string,data:{product:IProduct[]|[]|Ipaginate<IProduct>}}>{const products = await this.productRepositoryService.find({
    filter: {},
    populate:[{path:'categoryId'}]
})
   
    return{message:'Done',data:{product:products}}
}



    private calculateFinelPrice(
        originalPrice:number,
        discountPercentage?:number,
    ): number{
        const price = originalPrice - ((discountPercentage || 0)/100)*originalPrice
        return price > 0 ? price : 0
    }   
}
