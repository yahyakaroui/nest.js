/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class RoleBasedFieldFilterInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const request = context.switchToHttp().getRequest();
    const role =
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      (request.user?.role as string) ||
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      (request.headers['x-role'] as string) ||
      // allow plain "role" header for clients like Postman
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      (request.headers['role'] as string) ||
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      (request.query.role as string) ||
      'client';
    const normalizedRole = role?.toLowerCase() === 'admin' ? 'admin' : 'client';

    return next
      .handle()
      .pipe(map((data) => this.filterResponse(data, normalizedRole)));
  }

  private filterResponse(data: any, role: string) {
    const allowed =
      role === 'admin'
        ? ['id', 'email', 'role', 'createdAt', 'updatedAt']
        : ['id', 'email'];

    if (Array.isArray(data)) {
      return data.map((item) => this.pickAllowedFields(item, allowed));
    }

    return this.pickAllowedFields(data, allowed);
  }

  private pickAllowedFields(item: any, allowed: string[]) {
    if (!item || typeof item !== 'object') return item;

    const filtered: Record<string, unknown> = {};
    allowed.forEach((field) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      if (item[field] !== undefined) filtered[field] = item[field];
    });

    // normalize ObjectId stored as _id or id
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (item.id && !filtered.id) filtered.id = item.id;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (item._id && !filtered.id && allowed.includes('id'))
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      filtered.id = item._id;

    return filtered;
  }
}
