import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { Task } from '../entities/task.entity';
import { TaskComment } from '../entities/task-comment.entity';

import { TaskStatus } from '../../../common/constants/status.enum';

@Injectable()
export class TaskService extends BaseService<Task> {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    @InjectRepository(TaskComment)
    private readonly commentRepository: Repository<TaskComment>,
  ) {
    super(taskRepository);
  }

  async updateStatus(id: string, status: TaskStatus): Promise<Task> {
    const task = await this.findOne(id);
    task.status = status;
    return await this.taskRepository.save(task);
  }

  async addComment(taskId: string, userId: string, commentText: string): Promise<TaskComment> {
    const comment = this.commentRepository.create({
      taskId: taskId,
      userId: userId,
      comment: commentText,
    });
    return await this.commentRepository.save(comment);
  }

  async getComments(taskId: string): Promise<TaskComment[]> {
    return await this.commentRepository.find({
      where: { taskId: taskId },
      relations: ['user'],
      order: { createdAt: 'ASC' },
    });
  }
}
