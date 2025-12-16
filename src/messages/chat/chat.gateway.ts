import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { MessageStatus } from '../message.entity';
import { MessagesService } from '../messages.service';

@WebSocketGateway()
export class ChatGateway {
  @WebSocketServer()
  server: Server;
  constructor(private readonly messagesService: MessagesService) {}
  @SubscribeMessage('send_message')
  async handleMessage(@MessageBody() data: { content?: string }) {
    const content = data.content?.trim();
    if (!content) {
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    const message = await this.messagesService.create(
      content,
      'sent' satisfies MessageStatus,
    );
    this.server?.emit('receive_message', message);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return message;
  }
}
