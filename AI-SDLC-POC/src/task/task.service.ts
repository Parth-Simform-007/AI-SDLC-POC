import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { AiService } from '../ai/ai.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { Task } from './models/task.model';

@Injectable()
export class TaskService {
  private tasks: Task[] = [];

  constructor(private readonly aiService: AiService) {}

  async create(dto: CreateTaskDto): Promise<Task> {
    const enrichment = await this.aiService.enrichTask(
      dto.title,
      dto.description,
    );

    const task: Task = {
      id: uuidv4(),
      title: dto.title,
      description: dto.description,
      aiGeneratedDescription: enrichment.detailedDescription,
      priority: enrichment.priority,
      estimatedHours: enrichment.estimatedHours,
      tags: enrichment.tags,
      createdAt: new Date().toISOString(),
    };

    this.tasks.push(task);
    return task;
  }

  findAll(): Task[] {
    return this.tasks;
  }
}
