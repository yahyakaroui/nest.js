import { ObjectId } from 'mongodb';
import { Column, Entity, ObjectIdColumn } from 'typeorm';

export type MessageStatus = 'sent' | 'received';

@Entity('messages')
export class Message {
  @ObjectIdColumn()
  id: ObjectId;

  @Column()
  content: string;

  @Column()
  status: MessageStatus;

  @Column()
  date: Date;
}
