import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Attempt } from '../attempts/schemas/attempt.schema.js';
import { Question } from '../questions/schemas/question.schema.js';
import { ResultatQuestion } from './schemas/resultat.schema.js';
import { ClassesService } from '../classes/classes.service.js';
import { QuizzesService } from '../quizzes/quizzes.service.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';

@Injectable()
export class GradingService {
  constructor(
    @InjectModel(Attempt.name)
    private readonly attemptModel: Model<Attempt>,
    @InjectModel(Question.name)
    private readonly questionModel: Model<Question>,
    @InjectModel(ResultatQuestion.name)
    private readonly resultatModel: Model<ResultatQuestion>,
    private readonly classesService: ClassesService,
    private readonly quizzesService: QuizzesService,
  ) {}

  // QUIZ-46 : correction automatique des QCM d'une tentative.
  // Règle : les points sont attribués SI ET SEULEMENT SI l'ensemble exact
  // des bonnes propositions est sélectionné (aucun point partiel).
  async corrigerQcm(attemptId: string, formateur: AuthUser) {
    // 1) La tentative existe
    const attempt = await this.attemptModel.findById(attemptId).exec();
    if (!attempt) {
      throw new NotFoundException('Tentative introuvable');
    }

    // 2) Le formateur est propriétaire de la classe du quiz (QUIZ-20)
    const quiz = await this.quizzesService.findOneMine(
      attempt.quiz.toString(),
      formateur,
    );

    // 3) Récupérer toutes les réponses QCM de la tentative avec leurs questions
    const reponsesQcm = attempt.reponses.filter(
      (r) => r.questionId !== undefined,
    );

    const sousTotal = { pointsObtenus: 0, pointsMax: 0, details: [] as any[] };

    for (const reponse of reponsesQcm) {
      const question = await this.questionModel
        .findById(reponse.questionId.toString())
        .exec();
      if (!question || question.type !== 'qcm') {
        continue; // on ignore ce qui n'est pas une question QCM
      }

      const pointsMax = question.points;
      const bonnesReponses = question.choix
        .filter((c) => c.correct)
        .map((c) => c.texte.trim().toLowerCase());

      const reponseEleve = Array.isArray(reponse.valeur)
        ? reponse.valeur.map((v: string) => v.trim().toLowerCase())
        : [String(reponse.valeur).trim().toLowerCase()];

      // QUIZ-46 : ensemble exact, aucun point partiel
      const bon =
        reponseEleve.length === bonnesReponses.length &&
        reponseEleve.every((v) => bonnesReponses.includes(v)) &&
        nouvellesReponsesSontExactes(reponseEleve, bonnesReponses);

      const pointsObtenus = bon ? pointsMax : 0;

      sousTotal.pointsObtenus += pointsObtenus;
      sousTotal.pointsMax += pointsMax;
      sousTotal.details.push({
        questionId: question._id,
        enonce: question.enonce,
        type: 'qcm',
        pointsObtenus,
        pointsMax,
        bon,
        reponseEleve,
        bonnesReponses,
      });

      // Persister le résultat de cette question (QUIZ-48)
      await this.resultatModel.findOneAndUpdate(
        { attempt: attempt._id, question: question._id },
        {
          attempt: attempt._id,
          question: question._id,
          type: 'qcm',
          pointsObtenus,
          pointsMax,
          bon,
          reponseEleve,
        },
        { upsert: true, new: true },
      );
    }

    return {
      attemptId: attempt._id,
      quizId: quiz._id,
      type: 'qcm',
      ...sousTotal,
    };
  }

  // GET : détail des résultats par question d'une tentative (formateur propriétaire)
  async getResultat(attemptId: string, formateur: AuthUser) {
    const attempt = await this.attemptModel.findById(attemptId).exec();
    if (!attempt) {
      throw new NotFoundException('Tentative introuvable');
    }

    const quiz = await this.quizzesService.findOneMine(
      attempt.quiz.toString(),
      formateur,
    );

    const resultats = await this.resultatModel
      .find({ attempt: attempt._id })
      .populate('question')
      .sort({ createdAt: 1 })
      .exec();

    const totalObtenus = resultats.reduce((s, r) => s + r.pointsObtenus, 0);
    const totalMax = resultats.reduce((s, r) => s + r.pointsMax, 0);

    return {
      attemptId: attempt._id,
      quizId: quiz._id,
      totalObtenus,
      totalMax,
      resultats,
    };
  }

  // QUIZ-49 : le formateur note une réponse Explain (0..barème + commentaire optionnel).
  // Quand TOUTES les questions de l'essai sont corrigées, on calcule le score final
  // et on passe la tentative en "terminee".
  async noterExplain(
    attemptId: string,
    questionId: string,
    pointsObtenus: number,
    commentaire: string | undefined,
    formateur: AuthUser,
  ) {
    // 1) La tentative existe
    const attempt = await this.attemptModel.findById(attemptId).exec();
    if (!attempt) {
      throw new NotFoundException('Tentative introuvable');
    }

    // 2) Le formateur est propriétaire de la classe du quiz (QUIZ-20)
    const quiz = await this.quizzesService.findOneMine(
      attempt.quiz.toString(),
      formateur,
    );

    // 3) La question existe, est de type "explain" et appartient à ce quiz
    const question = await this.questionModel.findById(questionId).exec();
    if (!question) {
      throw new NotFoundException('Question introuvable');
    }
    if (question.quiz.toString() !== quiz._id.toString()) {
      throw new BadRequestException('Cette question n\'appartient pas à ce quiz');
    }
    if (question.type !== 'explain') {
      throw new BadRequestException('Cette question n\'est pas de type Explain');
    }

    // 4) La note doit être comprise entre 0 et le barème de la question
    if (pointsObtenus < 0 || pointsObtenus > question.points) {
      throw new BadRequestException(
        `La note doit être comprise entre 0 et ${question.points}`,
      );
    }

    // 5) Persister/mettre à jour le résultat de cette question Explain
    await this.resultatModel.findOneAndUpdate(
      { attempt: attempt._id, question: question._id },
      {
        attempt: attempt._id,
        question: question._id,
        type: 'explain',
        pointsObtenus,
        pointsMax: question.points,
        bon: pointsObtenus === question.points,
        reponseEleve: undefined, // pas de réponse brute stockée ici (déjà dans Attempt)
        commentaire,
      },
      { upsert: true, new: true },
    );

    // 6) Vérifier si TOUTES les questions du quiz ont maintenant un résultat
    const nbQuestions = await this.questionModel
      .countDocuments({ quiz: quiz._id })
      .exec();
    const nbResultats = await this.resultatModel
      .countDocuments({ attempt: attempt._id })
      .exec();

    let terminee = false;
    let totalObtenus = 0;
    let totalMax = 0;
    let pourcentage = 0;

    if (nbResultats >= nbQuestions) {
      // Toutes les questions sont corrigées → score final
      const resultats = await this.resultatModel
        .find({ attempt: attempt._id })
        .exec();
      totalObtenus = resultats.reduce((s, r) => s + r.pointsObtenus, 0);
      totalMax = resultats.reduce((s, r) => s + r.pointsMax, 0);
      pourcentage = totalMax > 0 ? Math.round((totalObtenus / totalMax) * 100) : 0;

      // Marquer la tentative comme terminée (score final disponible)
      attempt.statut = 'terminee';
      await attempt.save();
      terminee = true;
    }

    return {
      attemptId: attempt._id,
      questionId: question._id,
      type: 'explain',
      pointsObtenus,
      pointsMax: question.points,
      commentaire,
      terminee,
      ...(terminee && {
        totalObtenus,
        totalMax,
        pourcentage,
        message: 'Tentative terminée : score final calculé.',
      }),
    };
  }
}

// Vérifie que les deux ensembles contiennent exactement les mêmes éléments
function nouvellesReponsesSontExactes(
  eleve: string[],
  bonnes: string[],
): boolean {
  if (eleve.length !== bonnes.length) return false;
  const copieBonnes = [...bonnes];
  for (const e of eleve) {
    const i = copieBonnes.indexOf(e);
    if (i === -1) return false;
    copieBonnes.splice(i, 1);
  }
  return copieBonnes.length === 0;
}
