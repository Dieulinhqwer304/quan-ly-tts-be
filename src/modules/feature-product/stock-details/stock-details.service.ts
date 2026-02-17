import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AbstractBaseService } from 'src/providers/abstract-base/abstract-base.service';
import { StockDetailDocument } from './schemas/stock-detail.schema';

@Injectable()
export class StockDetailsService extends AbstractBaseService<StockDetailDocument> {
  constructor(
    @InjectModel(StockDetailDocument.name)
    private readonly stockDetailModel: Model<StockDetailDocument>,
  ) {
    super(stockDetailModel);
  }
}
