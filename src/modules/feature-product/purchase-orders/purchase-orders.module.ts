import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PurchaseOrdersController } from './purchase-orders.controller';
import { PurchaseOrdersService } from './purchase-orders.service';
import { PurchaseOrderDocument, PurchaseOrderSchema } from './schemas/purchase-order.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: PurchaseOrderDocument.name, schema: PurchaseOrderSchema }])],
  controllers: [PurchaseOrdersController],
  providers: [PurchaseOrdersService],
  exports: [PurchaseOrdersService],
})
export class PurchaseOrdersModule {}
