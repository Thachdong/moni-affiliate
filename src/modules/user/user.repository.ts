import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { User } from './user.entity';
import { BaseRepository } from '../database/repositories/base.repository';

@Injectable()
export class UserRepository extends BaseRepository<User> {
  constructor(private readonly datasource: DataSource) {
    super(User, datasource);
  }
}
