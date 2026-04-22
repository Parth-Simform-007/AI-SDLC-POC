import { Module } from '@nestjs/common';
import { AiModule } from './ai/ai.module';
import { TaskModule } from './task/task.module';

@Module({
  imports: [AiModule, TaskModule],
})
export class AppModule {}
