import { Controller, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AUTH_JWT } from 'src/common/constants/app.constant';
import { AuthzGuard } from '../authz/guards/auth.guard';
import { UserService } from './user.service';

@ApiTags('User')
@ApiBearerAuth(AUTH_JWT)
@UseGuards(AuthzGuard)
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}
}
