import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Attempt } from './schemas/attempt.schema.js';
import { SubmitAttemptDto } from './dto/submit-attempt.dto.js';
import { ClassesService } from '../classes/classes.service.js';
import { QuizzesService } from '../quizzes/quizzes.service.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';

@Injectable()
export class AttemptsService {
  constructor(
    @InjectModel(Attempt.name)
    private readonly attemptModel: Model<Attempt>,
    private readonly classesService: ClassesService,
    private readonly quizzesService: QuizzesService,
  ) {}

  // POST /attempts : l'apprenant membre de la classe soumet ses réponses
  // Tentative UNIQUE par apprenant et par quiz (immuable après soumission)
  async submit(dto: SubmitAttemptDto, apprenant: AuthUser) {
    // 1) Le quiz existe et est publié (accessible aux apprenants)
    const quiz = await this.quizzesService.findOneMine(dto.quizId, apprenant);
    if (quiz.statut !== 'publie') {
      throw new BadRequestException('Ce quiz n\'est pas publié');
    }

    // 2) L'apprenant est membre de la classe du quiz
    const classe = await this.classesService.findById(quiz.classe.toString());
    const estMembre = classe.members.some(
      (m) => m.toString() === apprenant.id,
    );
    if (!estMembre) {
      throw new BadRequestException('Vous n\'êtes pas membre de cette classe');
    }

    // 3) Une seule tentative par apprenant et par quiz
    const dejaTentative = await this.attemptModel
      .findOne({ apprenant: apprenant.id, quiz: dto.quizId })
      .exec();
    if (dejaTentative) {
      throw new ConflictException('Vous avez déjà soumis ce quiz');
    }

    // 4) Créer la tentative (statut en_attente : correction des Explain après)
    return this.attemptModel.create({
      apprenant: apprenant.id,
      quiz: dto.quizId,
      reponses: dto.reponses.map((r) => ({
        questionId: r.questionId,
        valeur: r.valeur,
      })),
      statut: 'en_attente',
      soumiseA: new Date(),
    });
  }

  // GET /attempts/mes-tentatives : tentatives de l'apprenant connecté
  async findMine(apprenant: AuthUser) {
    return this.attemptModel
      .find({ apprenant: apprenant.id })
      .populate('quiz')
      .sort({ createdAt: -1 })
      .exec();
  }
}
