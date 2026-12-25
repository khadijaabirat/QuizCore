import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SeedService } from './seed.service.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { Classe, ClasseSchema } from '../classes/schemas/classe.schema.js';
import { Invitation, InvitationSchema } from '../invitations/schemas/invitation.schema.js';
import { Quiz, QuizSchema } from '../quizzes/schemas/quiz.schema.js';
import { Question, QuestionSchema } from '../questions/schemas/question.schema.js';
import { Attempt, AttemptSchema } from '../attempts/schemas/attempt.schema.js';
import { ResultatQuestion, ResultatQuestionSchema } from '../grading/schemas/resultat.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Classe.name, schema: ClasseSchema },
      { name: Invitation.name, schema: InvitationSchema },
      { name: Quiz.name, schema: QuizSchema },
      { name: Question.name, schema: QuestionSchema },
      { name: Attempt.name, schema: AttemptSchema },
      { name: ResultatQuestion.name, schema: ResultatQuestionSchema },
    ]),
  ],
  providers: [SeedService],
  exports: [SeedService],
})
export class SeedModule {}
