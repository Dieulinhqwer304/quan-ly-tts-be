import { Controller, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AUTH_JWT } from 'src/common/constants/app.constant';
import { AuthzGuard } from '../authz/guards/auth.guard';
import { PermissionService } from './permission.service';

@ApiTags('Permission')
@ApiBearerAuth(AUTH_JWT)
@UseGuards(AuthzGuard)
@Controller('permission')
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}
}
