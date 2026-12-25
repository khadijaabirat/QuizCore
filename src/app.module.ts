import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ClassesModule } from './classes/classes.module.js';
import { InvitationsModule } from './invitations/invitations.module.js';
import { QuizzesModule } from './quizzes/quizzes.module.js';
import { QuestionsModule } from './questions/questions.module.js';
import { AttemptsModule } from './attempts/attempts.module.js';
import { GradingModule } from './grading/grading.module.js';
import { SeedModule } from './seed/seed.module.js';

@Module({
  imports: [
    MongooseModule.forRoot('mongodb://localhost:27017/quizcore'),
    UsersModule,
    AuthModule,
    ClassesModule,
    InvitationsModule,
    QuizzesModule,
    QuestionsModule,
    AttemptsModule,
    GradingModule,
    SeedModule,
  ],
})
export class AppModule {}
