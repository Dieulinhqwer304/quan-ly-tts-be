import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FilterQuery, Types } from 'mongoose';
import { StocksService } from './stocks.service';
import { CreateStockRequest, QueryStockRequest, UpdateStockRequest } from './dtos/stock.request';
import { AUTH_JWT } from 'src/common/constants/app.constant';
import { AuthzGuard } from 'src/modules/feature-auth/authz/guards/auth.guard';
import { StockDocument } from './schemas/stock.schema';

@ApiTags('Stocks')
@ApiBearerAuth(AUTH_JWT)
@UseGuards(AuthzGuard)
@Controller('stocks')
export class StocksController {
  constructor(private readonly stocksService: StocksService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo kho mới' })
  async create(@Body() dto: CreateStockRequest) {
    return this.stocksService.createRecord(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách kho có phân trang' })
  async findAll(@Query() query: QueryStockRequest) {
    const { page = 1, limit = 10, search, type } = query;

    const filter: FilterQuery<StockDocument> = {};
    if (type) {
      filter.type = type;
    }

    return this.stocksService.getRecordsWithPagination(filter, {
      page,
      limit,
      search,
      searchFields: ['name'],
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết kho theo ID' })
  async findOne(@Param('id') id: string) {
    return this.stocksService.getRecord({ _id: new Types.ObjectId(id) });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật kho' })
  async update(@Param('id') id: string, @Body() dto: UpdateStockRequest) {
    return this.stocksService.updateRecord({ _id: new Types.ObjectId(id) }, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa kho (soft delete)' })
  async remove(@Param('id') id: string) {
    return this.stocksService.deleteRecord({ _id: new Types.ObjectId(id) });
  }

  @Delete()
  @ApiOperation({ summary: 'Xóa nhiều kho (soft delete)' })
  async removeMany(@Body('ids') ids: string[]) {
    const objectIds = ids.map((stockId) => new Types.ObjectId(stockId));
    return this.stocksService.deleteRecords({ _id: { $in: objectIds } });
  }
}
