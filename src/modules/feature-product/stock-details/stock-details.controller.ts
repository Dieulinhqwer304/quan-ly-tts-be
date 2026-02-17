import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FilterQuery, Types } from 'mongoose';
import { StockDetailsService } from './stock-details.service';
import {
  CreateStockDetailRequest,
  QueryStockDetailRequest,
  UpdateStockDetailRequest,
} from './dtos/stock-detail.request';
import { AUTH_JWT } from 'src/common/constants/app.constant';
import { AuthzGuard } from 'src/modules/feature-auth/authz/guards/auth.guard';
import { StockDetailDocument } from './schemas/stock-detail.schema';

@ApiTags('Stock Details')
@ApiBearerAuth(AUTH_JWT)
@UseGuards(AuthzGuard)
@Controller('stock-details')
export class StockDetailsController {
  constructor(private readonly stockDetailsService: StockDetailsService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo bản ghi tồn kho chi tiết' })
  async create(@Body() dto: CreateStockDetailRequest) {
    return this.stockDetailsService.createRecord(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách tồn kho chi tiết có phân trang' })
  async findAll(@Query() query: QueryStockDetailRequest) {
    const { page = 1, limit = 10, warehouseId, productId, variantSku } = query;

    const filter: FilterQuery<StockDetailDocument> = {};
    if (warehouseId) filter.warehouseId = new Types.ObjectId(warehouseId);
    if (productId) filter.productId = new Types.ObjectId(productId);
    if (variantSku) filter.variantSku = variantSku;

    return this.stockDetailsService.getRecordsWithPagination(filter, {
      page,
      limit,
      searchFields: ['variantSku'],
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết tồn kho theo ID' })
  async findOne(@Param('id') id: string) {
    return this.stockDetailsService.getRecord({ _id: new Types.ObjectId(id) });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật tồn kho chi tiết' })
  async update(@Param('id') id: string, @Body() dto: UpdateStockDetailRequest) {
    return this.stockDetailsService.updateRecord({ _id: new Types.ObjectId(id) }, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa tồn kho chi tiết (soft delete)' })
  async remove(@Param('id') id: string) {
    return this.stockDetailsService.deleteRecord({ _id: new Types.ObjectId(id) });
  }

  @Delete()
  @ApiOperation({ summary: 'Xóa nhiều bản ghi tồn kho chi tiết (soft delete)' })
  async removeMany(@Body('ids') ids: string[]) {
    const objectIds = ids.map((recordId) => new Types.ObjectId(recordId));
    return this.stockDetailsService.deleteRecords({ _id: { $in: objectIds } });
  }
}
