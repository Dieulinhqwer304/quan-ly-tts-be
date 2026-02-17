import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { Task } from '../entities/task.entity';
import { TaskComment } from '../entities/task-comment.entity';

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

  async addComment(taskId: string, userId: string, commentText: string) {
    const comment = this.commentRepository.create({
      task: { id: taskId } as any,
      user: { id: userId } as any,
      comment: commentText,
    });
    return await this.commentRepository.save(comment);
  }

  async getComments(taskId: string) {
    return await this.commentRepository.find({
      where: { task: { id: taskId } as any },
      relations: ['author'],
      order: { createdAt: 'ASC' },
    });
  }
}
