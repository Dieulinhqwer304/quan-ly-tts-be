import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FilterQuery, Types } from 'mongoose';
import { OrdersService } from './orders.service';
import { CreateOrderRequest, QueryOrderRequest, UpdateOrderRequest } from './dtos/order.request';
import { OrderDocument } from './schemas/order.schema';
import { AUTH_JWT } from 'src/common/constants/app.constant';
import { AuthzGuard } from 'src/modules/feature-auth/authz/guards/auth.guard';

@ApiTags('Orders')
@ApiBearerAuth(AUTH_JWT)
@UseGuards(AuthzGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo đơn hàng mới' })
  async create(@Body() dto: CreateOrderRequest) {
    return this.ordersService.createRecord(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách đơn hàng có phân trang' })
  async findAll(@Query() query: QueryOrderRequest) {
    const { page = 1, limit = 10, search, status } = query;

    const filter: FilterQuery<OrderDocument> = {};
    if (status) filter.status = status;

    return this.ordersService.getRecordsWithPagination(filter, {
      page,
      limit,
      search,
      searchFields: ['orderCode'],
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết đơn hàng theo ID' })
  async findOne(@Param('id') id: string) {
    return this.ordersService.getRecord({ _id: new Types.ObjectId(id) });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật đơn hàng' })
  async update(@Param('id') id: string, @Body() dto: UpdateOrderRequest) {
    return this.ordersService.updateRecord({ _id: new Types.ObjectId(id) }, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa đơn hàng (soft delete)' })
  async remove(@Param('id') id: string) {
    return this.ordersService.deleteRecord({ _id: new Types.ObjectId(id) });
  }

  @Delete()
  @ApiOperation({ summary: 'Xóa nhiều đơn hàng (soft delete)' })
  async removeMany(@Body('ids') ids: string[]) {
    const objectIds = ids.map((orderId) => new Types.ObjectId(orderId));
    return this.ordersService.deleteRecords({ _id: { $in: objectIds } });
  }
}
