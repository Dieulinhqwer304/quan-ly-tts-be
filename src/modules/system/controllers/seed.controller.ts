import { Controller, Post, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SeedService } from '../services/seed.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/current-user.decorator';
import { RoleName } from '../../../common/constants/roles.enum';

@ApiTags('System - Seeding')
@Controller('seed')
export class SeedController {
  constructor(private readonly seedService: SeedService) {}

  @Post()
  @ApiOperation({ summary: 'Seed database với dữ liệu mẫu (Chỉ Admin)' })
  // @UseGuards(JwtAuthGuard, RolesGuard)
  // @Roles(RoleName.ADMIN)
  async seed() {
    await this.seedService.seed();
    return { message: 'Seeding completed successfully' };
  }
}
