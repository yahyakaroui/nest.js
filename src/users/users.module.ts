import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './users.controller';
import { AdminUsersController } from './admin-users.controller';
import { ClientUsersController } from './client-users.controller';
import { UsersService } from './users.service';
import { User } from './user.entity';
import { RoleBasedFieldFilterInterceptor } from './interceptors/role-based-field-filter.interceptor';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController, AdminUsersController, ClientUsersController],
  providers: [UsersService, RoleBasedFieldFilterInterceptor],
})
export class UsersModule {}
