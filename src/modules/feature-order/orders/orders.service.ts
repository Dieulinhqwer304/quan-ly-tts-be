import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AbstractBaseService } from 'src/providers/abstract-base/abstract-base.service';
import { OrderDocument } from './schemas/order.schema';

@Injectable()
export class OrdersService extends AbstractBaseService<OrderDocument> {
  constructor(
    @InjectModel(OrderDocument.name)
    private readonly orderModel: Model<OrderDocument>,
  ) {
    super(orderModel);
  }
}
