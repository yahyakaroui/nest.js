import { Test, TestingModule } from '@nestjs/testing';
import { ObjectId } from 'mongodb';
import { Message } from '../message.entity';
import { MessagesService } from '../messages.service';
import { ChatGateway } from './chat.gateway';

describe('ChatGateway', () => {
  let gateway: ChatGateway;
  let messagesService: MessagesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatGateway,
        {
          provide: MessagesService,
          useValue: {
            create: jest.fn(),
          },
        },
      ],
    }).compile();

    gateway = module.get<ChatGateway>(ChatGateway);
    messagesService = module.get<MessagesService>(MessagesService);
  });

  it('should be defined', () => {
    expect(gateway).toBeDefined();
  });

  it('should forward messages to the service', async () => {
    const createdMessage: Message = {
      id: new ObjectId(),
      content: 'hello',
      status: 'sent',
      date: new Date(),
    };
    const createSpy = jest
      .spyOn(messagesService, 'create')
      .mockResolvedValueOnce(createdMessage);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const result = await gateway.handleMessage({ content: ' hello ' });

    expect(createSpy).toHaveBeenCalledWith('hello', 'sent');
    expect(result).toEqual(createdMessage);
  });
});
