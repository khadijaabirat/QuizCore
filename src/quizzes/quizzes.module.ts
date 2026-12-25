import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { Quiz, QuizSchema } from './schemas/quiz.schema.js';
import { QuizzesService } from './quizzes.service.js';
import { QuizzesController } from './quizzes.controller.js';
import { ClassesModule } from '../classes/classes.module.js';
import { QuestionsModule } from '../questions/questions.module.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Quiz.name, schema: QuizSchema }]),
    ClassesModule,
    QuestionsModule,
    // Même configuration JWT que dans AuthModule (pour utiliser les guards ici)
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'change_me_to_a_long_random_secret',
      signOptions: { expiresIn: '1d' },
    }),
  ],
  controllers: [QuizzesController],
  providers: [QuizzesService, JwtAuthGuard, RolesGuard],
  exports: [QuizzesService],
})
export class QuizzesModule {}
