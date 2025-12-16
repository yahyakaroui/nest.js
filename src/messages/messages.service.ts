import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MongoRepository } from 'typeorm';
import { Message, MessageStatus } from './message.entity';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message)
    private readonly messagesRepository: MongoRepository<Message>,
  ) {}

  async create(content: string, status: MessageStatus): Promise<Message> {
    const message = this.messagesRepository.create({
      content,
      status,
      date: new Date(),
    });
    return this.messagesRepository.save(message);
  }
}
