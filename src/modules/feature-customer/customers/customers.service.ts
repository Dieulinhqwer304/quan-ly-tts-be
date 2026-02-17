import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AbstractBaseService } from 'src/providers/abstract-base/abstract-base.service';
import { CustomerDocument } from './schemas/customer.schema';

@Injectable()
export class CustomersService extends AbstractBaseService<CustomerDocument> {
  constructor(
    @InjectModel(CustomerDocument.name)
    private readonly customerModel: Model<CustomerDocument>,
  ) {
    super(customerModel);
  }
}
