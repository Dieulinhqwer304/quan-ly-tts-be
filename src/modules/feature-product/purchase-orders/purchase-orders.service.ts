import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AbstractBaseService } from 'src/providers/abstract-base/abstract-base.service';
import { PurchaseOrderDocument } from './schemas/purchase-order.schema';

@Injectable()
export class PurchaseOrdersService extends AbstractBaseService<PurchaseOrderDocument> {
  constructor(
    @InjectModel(PurchaseOrderDocument.name)
    private readonly purchaseOrderModel: Model<PurchaseOrderDocument>,
  ) {
    super(purchaseOrderModel);
  }
}
