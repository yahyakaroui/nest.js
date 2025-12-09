import {
  Entity,
  ObjectIdColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  BeforeInsert,
  AfterInsert,
  AfterUpdate,
  BeforeRemove,
  AfterLoad,
} from 'typeorm';
import { ObjectId } from 'mongodb';
import { Logger } from '@nestjs/common';

// eslint-disable-next-line @typescript-eslint/no-unsafe-call
@Entity('users')
export class User {
  private readonly logger = new Logger(User.name);

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  @ObjectIdColumn()
  id: ObjectId;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  @Column()
  email: string;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  @Column()
  password?: string;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  @Column({ default: 'client' })
  role: 'admin' | 'client';

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  @Column({ default: false })
  active: boolean;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  @CreateDateColumn()
  createdAt: Date;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  @UpdateDateColumn()
  updatedAt: Date;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  @BeforeInsert()
  beforeInsert() {
    this.logger.log(`BeforeInsert → ${this.email}`);
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  @AfterInsert()
  afterInsert() {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    this.logger.log(`AfterInsert → ID=${this.id.toString()}`);
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  @AfterUpdate()
  afterUpdate() {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    this.logger.log(`AfterUpdate → ID=${this.id.toString()}`);
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  @BeforeRemove()
  beforeRemove() {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    this.logger.warn(`BeforeRemove → ID=${this.id.toString()}`);
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  @AfterLoad()
  afterLoad() {
    this.logger.log(`AfterLoad → ${this.email}`);
  }
}
