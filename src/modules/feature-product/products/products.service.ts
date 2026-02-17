import { Injectable } from '@nestjs/common';
import { AbstractBaseService } from 'src/providers/abstract-base/abstract-base.service';
import { ProductDocument } from './schemas/product.schema';
import { ProductsRepository } from './products.repository';

@Injectable()
export class ProductsService extends AbstractBaseService<ProductDocument> {
  constructor(private readonly productsRepository: ProductsRepository) {
    super(productsRepository);
  }
}
