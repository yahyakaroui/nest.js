import { Controller, Get, Query, UseInterceptors } from '@nestjs/common';
import { UsersService } from './users.service';
import { RoleBasedFieldFilterInterceptor } from './interceptors/role-based-field-filter.interceptor';

@Controller('client/users')
@UseInterceptors(RoleBasedFieldFilterInterceptor)
export class ClientUsersController {
  constructor(private readonly service: UsersService) {}

  @Get()
  findAllForClient() {
    return this.service.findAllWithRoleFilter('client');
  }

  @Get('recent')
  findRecent(@Query('days') days?: string) {
    return this.service.findCreatedWithinLastDays(Number(days) || 7);
  }
}
