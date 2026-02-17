import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { AbstractBaseService } from 'src/providers/abstract-base/abstract-base.service';
import { UserDocument } from './schemas/user.schema';

@Injectable()
export class UserService extends AbstractBaseService<UserDocument> {
  constructor(
    @InjectModel(UserDocument.name)
    private readonly userModel: Model<UserDocument>,
  ) {
    super(userModel);
  }
}
