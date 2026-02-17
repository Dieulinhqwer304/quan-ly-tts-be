import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FilterQuery, Types } from 'mongoose';
import { SuppliersService } from './suppliers.service';
import { CreateSupplierRequest, QuerySupplierRequest, UpdateSupplierRequest } from './dtos/supplier.request';
import { AUTH_JWT } from 'src/common/constants/app.constant';
import { AuthzGuard } from 'src/modules/feature-auth/authz/guards/auth.guard';
import { SupplierDocument } from './schemas/supplier.schema';

@ApiTags('Suppliers')
@ApiBearerAuth(AUTH_JWT)
@UseGuards(AuthzGuard)
@Controller('suppliers')
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo nhà cung cấp mới' })
  async create(@Body() dto: CreateSupplierRequest) {
    return this.suppliersService.createRecord(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách nhà cung cấp có phân trang' })
  async findAll(@Query() query: QuerySupplierRequest) {
    const { page = 1, limit = 10, search, taxCode } = query;

    const filter: FilterQuery<SupplierDocument> = {};
    if (taxCode) filter.taxCode = taxCode;

    return this.suppliersService.getRecordsWithPagination(filter, {
      page,
      limit,
      search,
      searchFields: ['name', 'taxCode'],
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết nhà cung cấp theo ID' })
  async findOne(@Param('id') id: string) {
    return this.suppliersService.getRecord({ _id: new Types.ObjectId(id) });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật nhà cung cấp' })
  async update(@Param('id') id: string, @Body() dto: UpdateSupplierRequest) {
    return this.suppliersService.updateRecord({ _id: new Types.ObjectId(id) }, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa nhà cung cấp (soft delete)' })
  async remove(@Param('id') id: string) {
    return this.suppliersService.deleteRecord({ _id: new Types.ObjectId(id) });
  }

  @Delete()
  @ApiOperation({ summary: 'Xóa nhiều nhà cung cấp (soft delete)' })
  async removeMany(@Body('ids') ids: string[]) {
    const objectIds = ids.map((supplierId) => new Types.ObjectId(supplierId));
    return this.suppliersService.deleteRecords({ _id: { $in: objectIds } });
  }
}
