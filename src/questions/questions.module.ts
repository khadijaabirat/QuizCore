import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { Question, QuestionSchema } from './schemas/question.schema.js';
import { QuestionsService } from './questions.service.js';
import { QuestionsController } from './questions.controller.js';
import { QuizzesModule } from '../quizzes/quizzes.module.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Question.name, schema: QuestionSchema }]),
    QuizzesModule,
    // Même configuration JWT que dans AuthModule (pour utiliser les guards ici)
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'change_me_to_a_long_random_secret',
      signOptions: { expiresIn: '1d' },
    }),
  ],
  controllers: [QuestionsController],
  providers: [QuestionsService, JwtAuthGuard, RolesGuard],
  exports: [QuestionsService, MongooseModule],
})
export class QuestionsModule {}
