import { Injectable } from '@nestjs/common';

@Injectable()
export class ReportsService {
  getHealth() {
    return { status: 'ok' };
  }
}
