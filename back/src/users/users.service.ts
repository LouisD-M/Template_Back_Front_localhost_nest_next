import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { Role } from '../auth/roles.enum';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}


  findNonAdminUsers() {
  return this.usersRepository.find({
    where: { role: Role.ETUDIANT },
    select: ['id', 'username', 'role'],
    order: { username: 'ASC' },
  });
}

  findAll() {
    return this.usersRepository.find({
      select: ['id', 'username', 'role'],
    });
  }


  findByUsername(username: string) {
    return this.usersRepository.findOne({
      where: { username },
    });
  }

  async create(createUserDto: CreateUserDto) {
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const user = this.usersRepository.create({
      username: createUserDto.username,
      password: hashedPassword,
      role: createUserDto.role,
    });

    return this.usersRepository.save(user);
  }
}