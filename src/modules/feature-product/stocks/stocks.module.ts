import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StocksController } from './stocks.controller';
import { StocksService } from './stocks.service';
import { StockDocument, StockSchema } from './schemas/stock.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: StockDocument.name, schema: StockSchema }])],
  controllers: [StocksController],
  providers: [StocksService],
  exports: [StocksService],
})
export class StocksModule {}
