import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FilterQuery, Types } from 'mongoose';
import { PurchaseOrdersService } from './purchase-orders.service';
import {
  CreatePurchaseOrderRequest,
  QueryPurchaseOrderRequest,
  UpdatePurchaseOrderRequest,
} from './dtos/purchase-order.request';
import { AUTH_JWT } from 'src/common/constants/app.constant';
import { AuthzGuard } from 'src/modules/feature-auth/authz/guards/auth.guard';
import { PurchaseOrderDocument } from './schemas/purchase-order.schema';

@ApiTags('Purchase Orders')
@ApiBearerAuth(AUTH_JWT)
@UseGuards(AuthzGuard)
@Controller('purchase-orders')
export class PurchaseOrdersController {
  constructor(private readonly purchaseOrdersService: PurchaseOrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo phiếu nhập mới' })
  async create(@Body() dto: CreatePurchaseOrderRequest) {
    return this.purchaseOrdersService.createRecord(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách phiếu nhập có phân trang' })
  async findAll(@Query() query: QueryPurchaseOrderRequest) {
    const { page = 1, limit = 10, search, status, supplierId, warehouseId } = query;

    const filter: FilterQuery<PurchaseOrderDocument> = {};
    if (status) filter.status = status;
    if (supplierId) filter.supplierId = new Types.ObjectId(supplierId);
    if (warehouseId) filter.warehouseId = new Types.ObjectId(warehouseId);

    return this.purchaseOrdersService.getRecordsWithPagination(filter, {
      page,
      limit,
      search,
      searchFields: ['poCode'],
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết phiếu nhập theo ID' })
  async findOne(@Param('id') id: string) {
    return this.purchaseOrdersService.getRecord({ _id: new Types.ObjectId(id) });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật phiếu nhập' })
  async update(@Param('id') id: string, @Body() dto: UpdatePurchaseOrderRequest) {
    return this.purchaseOrdersService.updateRecord({ _id: new Types.ObjectId(id) }, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa phiếu nhập (soft delete)' })
  async remove(@Param('id') id: string) {
    return this.purchaseOrdersService.deleteRecord({ _id: new Types.ObjectId(id) });
  }

  @Delete()
  @ApiOperation({ summary: 'Xóa nhiều phiếu nhập (soft delete)' })
  async removeMany(@Body('ids') ids: string[]) {
    const objectIds = ids.map((poId) => new Types.ObjectId(poId));
    return this.purchaseOrdersService.deleteRecords({ _id: { $in: objectIds } });
  }
}
