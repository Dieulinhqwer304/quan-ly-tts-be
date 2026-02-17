import { Module } from '@nestjs/common';
import { CategoriesModule } from './categories/categories.module';
import { ProductsModule } from './products/products.module';
import { StocksModule } from './stocks/stocks.module';
import { StockDetailsModule } from './stock-details/stock-details.module';
import { SuppliersModule } from './suppliers/suppliers.module';
import { PurchaseOrdersModule } from './purchase-orders/purchase-orders.module';

@Module({
  imports: [ProductsModule, CategoriesModule, StocksModule, StockDetailsModule, SuppliersModule, PurchaseOrdersModule],
  exports: [ProductsModule, CategoriesModule, StocksModule, StockDetailsModule, SuppliersModule, PurchaseOrdersModule],
})
export class FeatureProductModule {}
