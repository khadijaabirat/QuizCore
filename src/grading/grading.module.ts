import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { Attempt, AttemptSchema } from '../attempts/schemas/attempt.schema.js';
import { Question, QuestionSchema } from '../questions/schemas/question.schema.js';
import { ResultatQuestion, ResultatQuestionSchema } from './schemas/resultat.schema.js';
import { GradingService } from './grading.service.js';
import { GradingController } from './grading.controller.js';
import { ClassesModule } from '../classes/classes.module.js';
import { QuizzesModule } from '../quizzes/quizzes.module.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Attempt.name, schema: AttemptSchema },
      { name: Question.name, schema: QuestionSchema },
      { name: ResultatQuestion.name, schema: ResultatQuestionSchema },
    ]),
    ClassesModule,
    QuizzesModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'change_me_to_a_long_random_secret',
      signOptions: { expiresIn: '1d' },
    }),
  ],
  controllers: [GradingController],
  providers: [GradingService],
  exports: [GradingService],
})
export class GradingModule {}
