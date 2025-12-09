import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, LessThan, MoreThanOrEqual, MongoRepository } from 'typeorm';
import { ObjectId } from 'mongodb';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  createUser(email: string, role: 'admin' | 'client'): Promise<User> {
    throw new Error('Method not implemented.');
  }
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private readonly repo: MongoRepository<User>,
  ) {}

  async create(dto: CreateUserDto) {
    const alreadyExisting = await this.repo.findOne({
      where: { email: dto.email },
    });
    if (alreadyExisting)
      throw new BadRequestException('Cet email est déjà utilisé');

    const user = this.repo.create({
      ...dto,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      role: dto.role ?? 'client',
      active: true,
    });
    return this.repo.save(user);
  }

  findAll() {
    return this.repo.find();
  }

  async findOneById(id: string) {
    const user = await this.repo.findOne({
      where: { id: new ObjectId(id) },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findOneByEmail(email: string) {
    const user = await this.repo.findOne({ where: { email } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  findActive() {
    return this.repo.find({ where: { active: true } });
  }

  async update(id: string, dto: UpdateUserDto) {
    return this.updateWithLog(id, dto);
  }

  async remove(id: string) {
    const user = await this.findOneById(id);
    return this.repo.remove(user);
  }

  async activate(email: string, password: string) {
    const user = await this.findOneByEmail(email);
    if (user.password !== password)
      throw new UnauthorizedException('Wrong password');

    user.active = true;
    return this.repo.save(user);
  }

  findAllWithRoleFilter(role: string) {
    const normalizedRole = role?.toLowerCase() === 'admin' ? 'admin' : 'client';

    const select =
      normalizedRole === 'admin'
        ? {
            id: true,
            email: true,
            role: true,
            createdAt: true,
            updatedAt: true,
          }
        : {
            id: true,
            email: true,
          };

    return this.repo.find({ select });
  }

  findNotUpdatedSince(months = 6) {
    const threshold = new Date();
    threshold.setMonth(threshold.getMonth() - months);
    return this.repo.find({
      where: { updatedAt: LessThan(threshold) },
    });
  }

  findByEmailDomain(domain: string) {
    const cleanDomain = domain.startsWith('@') ? domain.slice(1) : domain;
    const escaped = cleanDomain.replace('.', '\\.');
    const regex = new RegExp(`@${escaped}$`, 'i');
    return this.repo.find({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      where: { email: { $regex: regex } as any },
    });
  }

  findCreatedWithinLastDays(days = 7) {
    const threshold = new Date();
    threshold.setDate(threshold.getDate() - days);
    return this.repo.find({
      where: { createdAt: MoreThanOrEqual(threshold) },
      order: { createdAt: 'DESC' },
    });
  }

  async countByRole() {
    const results = await this.repo
      .aggregate<{ _id: string; count: number }>([
        // eslint-disable-next-line prettier/prettier
        { $group: { _id: '$role', count: { $sum: 1 } } },
      ])
      .toArray();
    return results.map((r) => ({ role: r._id, count: r.count }));
  }

  findCreatedBetween(date1: Date, date2: Date) {
    return this.repo.find({
      where: { createdAt: Between(date1, date2) },
      order: { createdAt: 'ASC' },
    });
  }

  findMostRecent(limit = 5) {
    return this.repo.find({
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async averageDaysBetweenCreationAndUpdate() {
    const result = await this.repo
      .aggregate<{
        _id: null;
        avgDays: number;
      }>([
        {
          $project: {
            diffDays: {
              $divide: [
                { $subtract: ['$updatedAt', '$createdAt'] },
                1000 * 60 * 60 * 24,
              ],
            },
          },
        },
        { $group: { _id: null, avgDays: { $avg: '$diffDays' } } },
      ])
      .toArray();

    return result[0]?.avgDays ?? 0;
  }

  async findPaginated(
    page = 1,
    limit = 10,
    sort?: Record<string, 'ASC' | 'DESC'>,
  ) {
    const safeLimit = Math.max(1, Math.min(limit, 100));
    const skip = (Math.max(page, 1) - 1) * safeLimit;

    const order = sort ?? { createdAt: 'DESC' };

    const [items, total] = await Promise.all([
      this.repo.find({ skip, take: safeLimit, order }),
      this.repo.count(),
    ]);

    return {
      items,
      total,
      page: Math.max(page, 1),
      limit: safeLimit,
    };
  }

  findSortedByCreatedAtDesc() {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  findSortedByRoleThenCreatedAt() {
    return this.repo.find({ order: { role: 'ASC', createdAt: 'DESC' } });
  }

  async updateWithLog(id: string, dto: UpdateUserDto) {
    const user = await this.findOneById(id);
    const before: Partial<User> = { ...user };
    Object.assign(user, dto);
    const saved = await this.repo.save(user);

    this.logger.log(`Update user ${id}: ${this.buildChangeLog(before, saved)}`);
    return saved;
  }

  private buildChangeLog(previous: Partial<User>, current: User) {
    const trackedKeys: (keyof User)[] = ['email', 'role', 'active', 'password'];
    const changes = trackedKeys
      .filter((key) => previous[key] !== current[key])
      .map(
        (key) =>
          `${String(key)}: ${String(previous[key])} -> ${String(current[key])}`,
      );
    return changes.length ? changes.join('; ') : 'no changes detected';
  }

  async deactivateInactiveSinceOneYear() {
    const threshold = new Date();
    threshold.setFullYear(threshold.getFullYear() - 1);
    return this.repo.update(
      { updatedAt: LessThan(threshold), active: true },
      { active: false },
    );
  }

  async bulkUpdateRoleByDomain(domain: string, role: 'admin' | 'client') {
    const cleanDomain = domain.startsWith('@') ? domain.slice(1) : domain;
    const escaped = cleanDomain.replace('.', '\\.');
    const regex = new RegExp(`@${escaped}$`, 'i');
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    return this.repo.update({ email: { $regex: regex } as any }, { role });
  }
}
