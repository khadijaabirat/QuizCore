import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { Attempt, AttemptSchema } from './schemas/attempt.schema.js';
import { AttemptsService } from './attempts.service.js';
import { AttemptsController } from './attempts.controller.js';
import { ClassesModule } from '../classes/classes.module.js';
import { QuizzesModule } from '../quizzes/quizzes.module.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Attempt.name, schema: AttemptSchema }]),
    ClassesModule,
    QuizzesModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'change_me_to_a_long_random_secret',
      signOptions: { expiresIn: '1d' },
    }),
  ],
  controllers: [AttemptsController],
  providers: [AttemptsService, JwtAuthGuard, RolesGuard],
  exports: [AttemptsService],
})
export class AttemptsModule {}
