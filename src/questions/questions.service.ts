import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Question, QuestionType } from './schemas/question.schema.js';
import { CreateQuestionDto } from './dto/create-question.dto.js';
import { UpdateQuestionDto } from './dto/update-question.dto.js';
import { ChoixDto } from './dto/choix.dto.js';
import { QuizzesService } from '../quizzes/quizzes.service.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';

@Injectable()
export class QuestionsService {
  constructor(
    @InjectModel(Question.name)
    private readonly questionModel: Model<Question>,
    private readonly quizzesService: QuizzesService,
  ) {}

  // QUIZ-41 : après publication (ou clôture), le quiz est figé → pas de modification de questions
  private async findMyBrouillonQuiz(quizId: string, formateur: AuthUser) {
    const quiz = await this.quizzesService.findOneMine(quizId, formateur);
    if (quiz.statut !== 'brouillon') {
      throw new ConflictException(
        'Ce quiz est publié ou clôturé : ses questions ne peuvent plus être modifiées',
      );
    }
    return quiz;
  }

  // Trouver la question dans CE quiz (404 sinon)
  private async findOneInQuiz(quizId: string, questionId: string) {
    const question = await this.questionModel
      .findOne({ _id: questionId, quiz: quizId })
      .exec();
    if (!question) {
      throw new NotFoundException('Question introuvable dans ce quiz');
    }
    return question;
  }

  // QUIZ-38 : les règles métier d'une question, vérifiées AVANT sauvegarde
  private validate(
    type: QuestionType,
    points: number,
    choix: ChoixDto[],
    choixUnique: boolean,
  ): { texte: string; correct: boolean }[] {
    if (!points || points <= 0) {
      throw new BadRequestException('Les points doivent être > 0');
    }

    if (type === 'explain') {
      return []; // pas de propositions pour une réponse libre
    }

    // QCM : au moins 2 propositions
    if (!choix || choix.length < 2) {
      throw new BadRequestException('Un QCM doit avoir au moins 2 propositions');
    }

    // QCM : propositions distinctes (texte nettoyé, insensible à la casse)
    const textes = choix.map((c) => c.texte.trim().toLowerCase());
    if (new Set(textes).size !== textes.length) {
      throw new BadRequestException('Les propositions doivent être distinctes');
    }

    // QCM : au moins une bonne réponse
    const correctes = choix.filter((c) => c.correct);
    if (correctes.length === 0) {
      throw new BadRequestException('Un QCM doit avoir au moins une bonne réponse');
    }

    // Choix unique : exactement une bonne réponse
    if (choixUnique && correctes.length !== 1) {
      throw new BadRequestException(
        'Question à choix unique : exactement une bonne réponse',
      );
    }

    return choix.map((c) => ({
      texte: c.texte.trim(),
      correct: c.correct ?? false,
    }));
  }

  // POST /quizzes/:quizId/questions
  async create(quizId: string, dto: CreateQuestionDto, formateur: AuthUser) {
    const quiz = await this.findMyBrouillonQuiz(quizId, formateur);

    const choix = this.validate(
      dto.type,
      dto.points,
      dto.choix ?? [],
      dto.choixUnique ?? false,
    );

    return this.questionModel.create({
      quiz: quiz._id,
      type: dto.type,
      enonce: dto.enonce.trim(),
      points: dto.points,
      choix,
      choixUnique: dto.type === 'qcm' ? (dto.choixUnique ?? false) : false,
      consigneCorrection:
        dto.type === 'explain' ? dto.consigneCorrection : undefined,
    });
  }

  // GET /quizzes/:quizId/questions (quiz à moi, même publié)
  async findByQuiz(quizId: string, formateur: AuthUser) {
    await this.quizzesService.findOneMine(quizId, formateur);
    return this.questionModel
      .find({ quiz: quizId })
      .sort({ createdAt: 1 })
      .exec();
  }

  // PATCH /quizzes/:quizId/questions/:questionId (brouillon seulement)
  async update(
    quizId: string,
    questionId: string,
    dto: UpdateQuestionDto,
    formateur: AuthUser,
  ) {
    await this.findMyBrouillonQuiz(quizId, formateur);
    const question = await this.findOneInQuiz(quizId, questionId);

    const points = dto.points ?? question.points;
    const choixUnique = dto.choixUnique ?? question.choixUnique;
    const choixDto: ChoixDto[] =
      dto.choix ??
      question.choix.map((c) => ({ texte: c.texte, correct: c.correct }));

    const choix = this.validate(question.type, points, choixDto, choixUnique);

    if (dto.enonce !== undefined) question.enonce = dto.enonce.trim();
    question.points = points;
    question.choix = choix;
    question.choixUnique = choixUnique;
    if (dto.consigneCorrection !== undefined) {
      question.consigneCorrection = dto.consigneCorrection;
    }

    await question.save();
    return question;
  }

  // DELETE /quizzes/:quizId/questions/:questionId (brouillon seulement)
  async remove(
    quizId: string,
    questionId: string,
    formateur: AuthUser,
  ) {
    await this.findMyBrouillonQuiz(quizId, formateur);
    const question = await this.findOneInQuiz(quizId, questionId);

    await question.deleteOne();
    return { id: questionId, deleted: true };
  }
}
