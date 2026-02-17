import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StockDetailsController } from './stock-details.controller';
import { StockDetailsService } from './stock-details.service';
import { StockDetailDocument, StockDetailSchema } from './schemas/stock-detail.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: StockDetailDocument.name, schema: StockDetailSchema }])],
  controllers: [StockDetailsController],
  providers: [StockDetailsService],
  exports: [StockDetailsService],
})
export class StockDetailsModule {}
