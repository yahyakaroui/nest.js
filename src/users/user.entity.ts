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

@Entity('users')
export class User {
  private readonly logger = new Logger(User.name);

  @ObjectIdColumn()
  id: ObjectId;

  @Column()
  email: string;

  @Column()
  password?: string;

  @Column({ default: 'client' })
  role: 'admin' | 'client';

  @Column({ default: false })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @BeforeInsert()
  beforeInsert() {
    this.logger.log(`BeforeInsert → ${this.email}`);
  }

  @AfterInsert()
  afterInsert() {
    this.logger.log(`AfterInsert → ID=${this.id.toString()}`);
  }

  @AfterUpdate()
  afterUpdate() {
    this.logger.log(`AfterUpdate → ID=${this.id.toString()}`);
  }

  @BeforeRemove()
  beforeRemove() {
    this.logger.warn(`BeforeRemove → ID=${this.id.toString()}`);
  }

  @AfterLoad()
  afterLoad() {
    this.logger.log(`AfterLoad → ${this.email}`);
  }
}
