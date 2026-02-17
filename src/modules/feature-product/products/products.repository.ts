import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MongooseBaseRepository } from 'src/common/databases/repositories/mongoose.repository';
import { ProductDocument } from './schemas/product.schema';

@Injectable()
export class ProductsRepository extends MongooseBaseRepository<ProductDocument> {
  constructor(
    @InjectModel(ProductDocument.name)
    model: Model<ProductDocument>,
  ) {
    super(model);
  }
}
