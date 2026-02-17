import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AbstractBaseService } from 'src/providers/abstract-base/abstract-base.service';
import { SupplierDocument } from './schemas/supplier.schema';

@Injectable()
export class SuppliersService extends AbstractBaseService<SupplierDocument> {
  constructor(
    @InjectModel(SupplierDocument.name)
    private readonly supplierModel: Model<SupplierDocument>,
  ) {
    super(supplierModel);
  }
}
