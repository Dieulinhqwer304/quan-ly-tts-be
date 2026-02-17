import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AbstractBaseService } from 'src/providers/abstract-base/abstract-base.service';
import { StockDocument } from './schemas/stock.schema';

@Injectable()
export class StocksService extends AbstractBaseService<StockDocument> {
  constructor(
    @InjectModel(StockDocument.name)
    private readonly stockModel: Model<StockDocument>,
  ) {
    super(stockModel);
  }
}
