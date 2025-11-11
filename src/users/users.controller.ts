import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  Headers,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';

@Controller('users')
export class UsersController {
  private users = [
    {
      id: 1,
      username: 'Mohamed',
      email: 'mohamed@esprit.tn',
      status: 'active',
    },
    { id: 2, username: 'Sarra', email: 'sarra@esprit.tn', status: 'inactive' },
    { id: 3, username: 'Ali', email: 'ali@esprit.tn', status: 'inactive' },
    { id: 4, username: 'Eya', email: 'eya@esprit.tn', status: 'active' },
  ];

  @Get()
  getAll(@Query('status') status?: string) {
    if (status) return this.users.filter((u) => u.status === status);
    return this.users;
  }

  @Get(':id')
  getOne(@Param('id') id: number) {
    return this.users.find((u) => u.id === +id);
  }

  @Post()
  create(
    @Body() newUser: CreateUserDto,
    @Headers('Authorization') auth: string,
  ) {
    console.log('Auth header:', auth);
    const id = this.users.length + 1;
    const user = { id, ...newUser, status: 'active' };
    this.users.push(user);
    return user;
  }

  @Put(':id')
  update(@Param('id') id: number, @Body() updatedUser: CreateUserDto) {
    const index = this.users.findIndex((u) => u.id === +id);
    if (index > -1)
      this.users[index] = { ...this.users[index], ...updatedUser };
    return this.users[index];
  }

  @Delete(':id')
  remove(@Param('id') id: number) {
    this.users = this.users.filter((u) => u.id !== +id);
    return { message: `User ${id} deleted` };
  }

  @Get('active/:status')
  getByStatus(@Param('status') status: string) {
    return this.users.filter((u) => u.status === status);
  }
}
