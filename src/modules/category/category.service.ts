import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CloudService, IAttachment } from 'src/common/multer/cloud.service';
import { CategoryDocument } from 'src/DB/model/Category.model';
import { UserDocument } from 'src/DB/model/User.model';
import { CategoryRepositoryService } from 'src/DB/repository/Category.repository.service';
import { CreateCategoryDTO } from './dto/create.dto';
import { FilterQuery, Types } from 'mongoose';
import { date } from 'zod';
import { CategoryFilterQueryDTO, UpdateCategoryDTO } from './dto/ubdate.dto';
import { ICategory } from './category.interface';
import { Ipaginate } from 'src/DB/repository/Database.repository';

@Injectable()
export class CategoryService {
constructor(
    private readonly cloudService: CloudService,
    private readonly categoryRepositoryService: CategoryRepositoryService<CategoryDocument>,
) {}
async create(
    categoryId?: Types.ObjectId,
    body?: CreateCategoryDTO,
    file?: Express.Multer.File) {
    console.log(body);
    console.log(file);

  
if(
    body?.name && 
    await this.categoryRepositoryService.findOne({
        filter:{name:body.name},
    })
){
    throw new ConflictException('category name exists')
}
const folderId = String(Math.floor(Math.random()*(999999-100000+1)+100000))

    if (!file) {
        throw new BadRequestException('File is required');
    }
    const {secure_url,public_id} = await this.cloudService.uploadFile(file, {
        folder: `${process.env.APP_NAME}/category/${folderId}`
    });
    const category= await this.categoryRepositoryService.create({
        name: body?.name,
        logo:{
            secure_url,
            public_id,
        },
        folderId,
        createdBy:categoryId,
    })
    return {message:'done'}
}



async update(
    
    categoryId: Types.ObjectId,
    body?: UpdateCategoryDTO,
    file?: Express.Multer.File
) {
    console.log({body,file,categoryId});

    const category = await this.categoryRepositoryService.findOne({
        filter:{_id: categoryId},  
    })
    if(!category){
    throw new NotFoundException('In-valid category Id')
    }

if(
    body?.name &&
    (await this.categoryRepositoryService.findOne({
        filter: {name: body.name, _id: { $ne: categoryId } },
    }))
){
    throw new ConflictException('category name exists')
}


let logo: IAttachment | undefined;
if(file){
    const {secure_url,public_id} = await this.cloudService.uploadFile(file, {
        folder: `${process.env.APP_NAME}/category/${category.folderId}`,
    },
);
    logo = { secure_url, public_id};
}

const updatedCategory = await this.categoryRepositoryService.updateOne({
    filter: {
        _id: categoryId,
       },
        data:{
            
            ...(body?.name && { name: body.name }),
            
            ...(logo && { logo }),
        },
    });


if (updatedCategory.modifiedCount && file){
        await this.cloudService.destroyFiles([category.logo.public_id]);
    }
    return {message:'Done'};
}


async findOne(
    categoryId: Types.ObjectId,

): Promise<{message:string,data:{category: ICategory}}>{


    const category = await this.categoryRepositoryService.findOne({
        filter:{_id: categoryId},  
        populate:[{path:'createdBy'}]
    })
    if(!category){
    throw new NotFoundException('In-valid category Id')
    }

    return {message:'Done',data:{category}}
}



async find(
    query: CategoryFilterQueryDTO,

): Promise<{message:string,data:{categories: ICategory[]|[] | Ipaginate<ICategory>}}>{

    let filter:FilterQuery<CategoryDocument>={}
    if(query?.name){
        filter={
            $or:[{name:{$regex:`${query.name}`,$options:'i'}},
                {slug:{$regex:`${query.name}`,$options:'i'}},
            ]
        }
    }
    const categories = await this.categoryRepositoryService.find({
        filter,
        select:query.select,
        sort:query.sort,
        page:query.page,
        populate:[{path:'createdBy'}]

    }) 
    return {message:'Done',data:{categories}}
}
}