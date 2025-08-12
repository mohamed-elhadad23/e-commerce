import { ConflictException, Injectable } from '@nestjs/common';
import { DataBaseRepository } from './Database.repository';
import { Product } from '../model/Product.model';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class ProductRepositoryService<
  TDocument,
> extends DataBaseRepository<TDocument> {
  constructor(
    @InjectModel(Product.name) readonly ProductModel: Model<TDocument>,
  ) {
    super(ProductModel);
  }
}