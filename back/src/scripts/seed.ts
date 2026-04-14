import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { Role } from '../auth/roles.enum';

const AppDataSource = new DataSource({
  type: 'sqlite',
  database: 'database.sqlite',
  entities: [User],
  synchronize: true,
});

async function seed() {
  await AppDataSource.initialize();

  const userRepository = AppDataSource.getRepository(User);

  const adminExists = await userRepository.findOne({
    where: { username: 'admin' },
  });

  if (!adminExists) {
    const hashedPassword = await bcrypt.hash('admin123', 10);

    const admin = userRepository.create({
      username: 'admin',
      password: hashedPassword,
      role: Role.ADMIN,
    });

    await userRepository.save(admin);
    console.log('Admin créé : admin');
  } else {
    console.log('Admin déjà existant : admin');
  }

  for (let i = 1; i <= 20; i++) {
    const username = `GROUPE ${i}`;

    const existingUser = await userRepository.findOne({
      where: { username },
    });

    if (existingUser) {
      console.log(`Utilisateur déjà existant : ${username}`);
      continue;
    }

    const hashedPassword = await bcrypt.hash('etudiant123', 10);

    const studentUser = userRepository.create({
      username,
      password: hashedPassword,
      role: Role.ETUDIANT,
    });

    await userRepository.save(studentUser);
    console.log(`Utilisateur créé : ${username}`);
  }

  await AppDataSource.destroy();
}

seed().catch((error) => {
  console.error('Erreur seed :', error);
});