import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { RolesGuard } from './auth/roles.guard';
import { Roles } from './auth/roles.decorator';
import { Role } from './auth/roles.enum';

@Controller()
export class AppController {
  @Get()
  getPublic() {
    return { message: 'API OK' };
  }


  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('admin')
  getAdminOnly() {
    return { message: 'Zone admin' };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ETUDIANT)
  @Get('etudiant')
  getEtudiantOnly() {
    return { message: 'Zone etudiant' };
  }
}