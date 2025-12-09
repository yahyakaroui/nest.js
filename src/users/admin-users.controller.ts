import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  Put,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { RoleBasedFieldFilterInterceptor } from './interceptors/role-based-field-filter.interceptor';
import { CreateUserDto } from './dto/create-user.dto';

@Controller('admin/users')
@UseInterceptors(RoleBasedFieldFilterInterceptor)
export class AdminUsersController {
  constructor(private readonly service: UsersService) {}

  @Post('create')
  create(@Body() body: CreateUserDto) {
    return this.service.create(body);
  }

  @Get()
  findAllForAdmin() {
    return this.service.findAllWithRoleFilter('admin');
  }

  @Get('stale')
  findNotUpdated(@Query('months') months?: string) {
    return this.service.findNotUpdatedSince(Number(months) || 6);
  }

  @Get('domain/:domain')
  findByDomain(@Param('domain') domain: string) {
    return this.service.findByEmailDomain(domain);
  }

  @Get('recent')
  findRecent(@Query('days') days?: string) {
    return this.service.findCreatedWithinLastDays(Number(days) || 7);
  }

  @Get('stats/count-by-role')
  countByRole() {
    return this.service.countByRole();
  }

  @Get('between')
  findCreatedBetween(@Query('start') start: string, @Query('end') end: string) {
    return this.service.findCreatedBetween(new Date(start), new Date(end));
  }

  @Get('most-recent')
  findMostRecent(@Query('limit') limit?: string) {
    return this.service.findMostRecent(Number(limit) || 5);
  }

  @Get('avg-days')
  averageDays() {
    return this.service.averageDaysBetweenCreationAndUpdate();
  }

  @Get('paginated')
  paginated(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('sort') sort?: string,
  ) {
    const order =
      sort && sort.includes(',')
        ? this.buildSort(sort)
        : { createdAt: 'DESC' as const };
    return this.service.findPaginated(
      Number(page) || 1,
      Number(limit) || 10,
      order,
    );
  }

  @Get('sorted')
  sorted() {
    return this.service.findSortedByRoleThenCreatedAt();
  }

  @Put('bulk-role')
  bulkRoleUpdate(@Body() body: { domain: string; role: 'admin' | 'client' }) {
    return this.service.bulkUpdateRoleByDomain(body.domain, body.role);
  }

  @Put('deactivate-inactive')
  deactivateInactive() {
    return this.service.deactivateInactiveSinceOneYear();
  }

  private buildSort(sort: string) {
    const parts = sort.split(',').map((p) => p.trim());
    const order: Record<string, 'ASC' | 'DESC'> = {};
    parts.forEach((field) => {
      const [key, dir] = field.split(':');
      order[key] = dir?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    });
    return order;
  }
}
