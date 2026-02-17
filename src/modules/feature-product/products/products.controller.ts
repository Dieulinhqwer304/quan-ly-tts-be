import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductRequest, QueryProductRequest, UpdateProductRequest } from './dtos/product.request';
import { FilterQuery, Types } from 'mongoose';
import { AUTH_JWT } from 'src/common/constants/app.constant';
import { AuthzGuard } from 'src/modules/feature-auth/authz/guards/auth.guard';
import { ProductDocument } from './schemas/product.schema';

@ApiTags('Products')
@ApiBearerAuth(AUTH_JWT)
@UseGuards(AuthzGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo sản phẩm mới' })
  async create(@Body() dto: CreateProductRequest) {
    return this.productsService.createRecord(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách sản phẩm có phân trang' })
  async findAll(@Query() query: QueryProductRequest) {
    const { page = 1, limit = 10, search, categoryId, status } = query;

    const filter: FilterQuery<ProductDocument> = {};
    if (categoryId) {
      filter.categoryId = new Types.ObjectId(categoryId);
    }
    if (status) {
      filter.status = status;
    }

    return this.productsService.getRecordsWithPagination(filter, {
      page,
      limit,
      search,
      searchFields: ['name'],
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết sản phẩm theo ID' })
  async findOne(@Param('id') id: string) {
    return this.productsService.getRecord({ _id: new Types.ObjectId(id) });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật sản phẩm' })
  async update(@Param('id') id: string, @Body() dto: UpdateProductRequest) {
    return this.productsService.updateRecord({ _id: new Types.ObjectId(id) }, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa sản phẩm (soft delete)' })
  async remove(@Param('id') id: string) {
    return this.productsService.deleteRecord({ _id: new Types.ObjectId(id) });
  }

  @Delete()
  @ApiOperation({ summary: 'Xóa nhiều sản phẩm (soft delete)' })
  async removeMany(@Body('ids') ids: string[]) {
    const objectIds = ids.map((id) => new Types.ObjectId(id));
    return this.productsService.deleteRecords({ _id: { $in: objectIds } });
  }
}
