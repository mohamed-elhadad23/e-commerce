import { Next } from '@nestjs/common';
import { MongooseModule, Prop, raw, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import slugify from 'slugify';
import { IAttachment } from 'src/common/multer/cloud.service';
import { ProductSize } from 'src/modules/prodect/product.interface';
import { IProduct } from 'src/modules/prodect/product.interface';

@Schema({ timestamps: true })
export class Product implements IProduct {

  @Prop({ required: true, minlength: 2, maxlength: 50 })
  name: string;


@Prop({required:true, minlength:2, maxlength:50000})
description: string;


  @Prop({ 
    required: true,
     minlength: 2, 
     maxlength: 75,
    default:function(this:Product) {
    return slugify(this.name,{trim:true})
  }})
  slug: string;


@Prop({required:true, type:Number,default:1})
stock: number;

@Prop({required:true, type:Number})
originalPrice: number;

@Prop({required:true, type:Number})
discountPercent: number;

@Prop({required:true, type:Number})
finalPrice: number;


@Prop({required:true, type:Array<String>})
colors: string[];

@Prop({required:true, type:String, enum: Object.values(ProductSize)})
size: ProductSize;

  @Prop(
    raw({
    secure_url: { type: String, required: true },
    public_id: { type: String, required: true },
  }),
)
  image: IAttachment;
   @Prop(
    raw([{
    secure_url: { type: String, required: true },
    public_id: { type: String, required: true },
  
  }]),
)
  gallery: IAttachment[];
  @Prop({required:true})
  folderId: string;


  @Prop({ required: true, ref: 'Category', type: Types.ObjectId })
  categoryId: Types.ObjectId;

  @Prop({ required: true, ref: 'User', type: Types.ObjectId })
  createdBy: Types.ObjectId;
}




export type ProductDocument = HydratedDocument<Product>;
export const ProductSchema = SchemaFactory.createForClass(Product);
export const ProductModel = MongooseModule.forFeatureAsync([
  {
     name: Product.name,
     useFactory() {

      ProductSchema.pre('updateOne', function (next) {
       
        let update = this.getUpdate();
        
        if(update && update['name']) {
          update['slug'] = slugify(update['name'], { trim: true });
          this.setUpdate(update);
        }
        
        next();
      });

      return ProductSchema;
     },
     },
    ]);
