import { Controller, Get, Post, Put, Param, Body, Query } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly service: UsersService) {}

  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.service.create(dto);
  }

  @Put('activate')
  activate(@Body() body: { email: string; password: string }) {
    return this.service.activate(body.email, body.password);
  }

  @Get()
  findAll(@Query('role') role?: string) {
    if (role) return this.service.findAllWithRoleFilter(role);
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOneById(id);
  }

  @Get('email/:email')
  findByEmail(@Param('email') email: string) {
    return this.service.findOneByEmail(email);
  }

  @Get('active')
  findActive() {
    return this.service.findActive();
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.service.update(id, dto);
  }

  @Get('advanced/not-updated')
  findNotUpdated(@Query('months') months?: string) {
    return this.service.findNotUpdatedSince(Number(months) || 6);
  }

  @Get('advanced/domain/:domain')
  findByDomain(@Param('domain') domain: string) {
    return this.service.findByEmailDomain(domain);
  }

  @Get('advanced/recent')
  findRecent(@Query('days') days?: string) {
    return this.service.findCreatedWithinLastDays(Number(days) || 7);
  }

  @Get('advanced/created-between')
  findCreatedBetween(@Query('start') start: string, @Query('end') end: string) {
    return this.service.findCreatedBetween(new Date(start), new Date(end));
  }

  @Get('advanced/most-recent')
  findMostRecent(@Query('limit') limit?: string) {
    return this.service.findMostRecent(Number(limit) || 5);
  }

  @Get('advanced/average-update-delay')
  averageUpdateDelay() {
    return this.service.averageDaysBetweenCreationAndUpdate();
  }

  @Get('advanced/paginated')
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

  @Get('advanced/sorted/created-at')
  sortedByCreatedAt() {
    return this.service.findSortedByCreatedAtDesc();
  }

  @Get('advanced/sorted/role-then-created')
  sortedRoleCreated() {
    return this.service.findSortedByRoleThenCreatedAt();
  }

  @Put('advanced/deactivate-inactive')
  deactivateInactive() {
    return this.service.deactivateInactiveSinceOneYear();
  }

  @Put('advanced/bulk-role')
  bulkRoleUpdate(@Body() body: { domain: string; role: 'admin' | 'client' }) {
    return this.service.bulkUpdateRoleByDomain(body.domain, body.role);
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
