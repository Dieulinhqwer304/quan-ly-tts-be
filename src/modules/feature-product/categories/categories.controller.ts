import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FilterQuery, Types } from 'mongoose';
import { CategoriesService } from './categories.service';
import { CreateCategoryRequest, QueryCategoryRequest, UpdateCategoryRequest } from './dtos/category.request';
import { AUTH_JWT } from 'src/common/constants/app.constant';
import { AuthzGuard } from 'src/modules/feature-auth/authz/guards/auth.guard';
import { CategoryDocument } from './schemas/category.schema';

@ApiTags('Categories')
@ApiBearerAuth(AUTH_JWT)
@UseGuards(AuthzGuard)
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo danh mục mới' })
  async create(@Body() dto: CreateCategoryRequest) {
    return this.categoriesService.createRecord(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách danh mục có phân trang' })
  async findAll(@Query() query: QueryCategoryRequest) {
    const { page = 1, limit = 10, search, parentId } = query;

    const filter: FilterQuery<CategoryDocument> = {};
    if (parentId) {
      filter.parentId = new Types.ObjectId(parentId);
    }

    return this.categoriesService.getRecordsWithPagination(filter, {
      page,
      limit,
      search,
      searchFields: ['name'],
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết danh mục theo ID' })
  async findOne(@Param('id') id: string) {
    return this.categoriesService.getRecord({ _id: new Types.ObjectId(id) });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật danh mục' })
  async update(@Param('id') id: string, @Body() dto: UpdateCategoryRequest) {
    return this.categoriesService.updateRecord({ _id: new Types.ObjectId(id) }, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa danh mục (soft delete)' })
  async remove(@Param('id') id: string) {
    return this.categoriesService.deleteRecord({ _id: new Types.ObjectId(id) });
  }

  @Delete()
  @ApiOperation({ summary: 'Xóa nhiều danh mục (soft delete)' })
  async removeMany(@Body('ids') ids: string[]) {
    const objectIds = ids.map((categoryId) => new Types.ObjectId(categoryId));
    return this.categoriesService.deleteRecords({ _id: { $in: objectIds } });
  }
}
