import { ConflictException, Injectable } from '@nestjs/common';
import { DataBaseRepository } from './Database.repository';
import { Cart } from '../model/Cart.model';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class CartRepositoryService<
  TDocument,
> extends DataBaseRepository<TDocument> {
  constructor(
    @InjectModel(Cart.name) readonly CartModel: Model<TDocument>,
  ) {
    super(CartModel);
  }
}