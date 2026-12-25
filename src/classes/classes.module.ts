import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { Classe, ClasseSchema } from './schemas/classe.schema.js';
import { ClassesService } from './classes.service.js';
import { ClassesController } from './classes.controller.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Classe.name, schema: ClasseSchema }]),
    // Même configuration JWT que dans AuthModule (pour utiliser les guards ici)
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'change_me_to_a_long_random_secret',
      signOptions: { expiresIn: '1d' },
    }),
  ],
  controllers: [ClassesController],
  providers: [ClassesService, JwtAuthGuard, RolesGuard],
  exports: [ClassesService],
})
export class ClassesModule {}
