import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FilterQuery, Types } from 'mongoose';
import { CustomersService } from './customers.service';
import { CreateCustomerRequest, QueryCustomerRequest, UpdateCustomerRequest } from './dtos/customer.request';
import { CustomerDocument } from './schemas/customer.schema';
import { AUTH_JWT } from 'src/common/constants/app.constant';
import { AuthzGuard } from 'src/modules/feature-auth/authz/guards/auth.guard';

@ApiTags('Customers')
@Controller('customers')
@ApiBearerAuth(AUTH_JWT)
@UseGuards(AuthzGuard)
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo khách hàng mới' })
  async create(@Body() dto: CreateCustomerRequest) {
    return this.customersService.createRecord(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách khách hàng có phân trang' })
  async findAll(@Query() query: QueryCustomerRequest) {
    const { page = 1, limit = 10, search, rank } = query;

    const filter: FilterQuery<CustomerDocument> = {};
    if (rank) filter.rank = rank;

    return this.customersService.getRecordsWithPagination(filter, {
      page,
      limit,
      search,
      searchFields: ['fullName', 'phone'],
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết khách hàng theo ID' })
  async findOne(@Param('id') id: string) {
    return this.customersService.getRecord({ _id: new Types.ObjectId(id) });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật khách hàng' })
  async update(@Param('id') id: string, @Body() dto: UpdateCustomerRequest) {
    return this.customersService.updateRecord({ _id: new Types.ObjectId(id) }, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa khách hàng (soft delete)' })
  async remove(@Param('id') id: string) {
    return this.customersService.deleteRecord({ _id: new Types.ObjectId(id) });
  }

  @Delete()
  @ApiOperation({ summary: 'Xóa nhiều khách hàng (soft delete)' })
  async removeMany(@Body('ids') ids: string[]) {
    const objectIds = ids.map((customerId) => new Types.ObjectId(customerId));
    return this.customersService.deleteRecords({ _id: { $in: objectIds } });
  }
}
