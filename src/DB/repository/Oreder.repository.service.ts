import { ConflictException, Injectable } from '@nestjs/common';
import { DataBaseRepository } from './Database.repository';
import { Order } from '../model/Order.model';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class OrderRepositoryService<
  TDocument,
> extends DataBaseRepository<TDocument> {
  constructor(
    @InjectModel(Order.name) readonly OrderModel: Model<TDocument>,
  ) {
    super(OrderModel);
  }
}