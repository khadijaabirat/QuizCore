import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from '../users/schemas/user.schema.js';
import { Classe } from '../classes/schemas/classe.schema.js';
import { Invitation } from '../invitations/schemas/invitation.schema.js';
import { Quiz } from '../quizzes/schemas/quiz.schema.js';
import { Question, QuestionType } from '../questions/schemas/question.schema.js';
import { Attempt } from '../attempts/schemas/attempt.schema.js';
import { ResultatQuestion } from '../grading/schemas/resultat.schema.js';

/**
 * QUIZ-59 : Seed data pour le scénario de démo du brief.
 *
 * Crée :
 *   1 utilisateur FORMATEUR
 *   1 utilisateur APPRENANT
 *   1 classe appartenant au formateur
 *   1 invitation acceptée (apprenant inscrit dans la classe)
 *   1 quiz mixte (QCM + Explain), publié
 *   1 tentative de l'apprenant, soumise
 *   Correction auto QCM + note Explain + score final
 *
 * Ne s'exécute que si SEED_DB=true dans .env ou l'environnement.
 */
@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectModel(Classe.name) private readonly classeModel: Model<Classe>,
    @InjectModel(Invitation.name)
    private readonly invitationModel: Model<Invitation>,
    @InjectModel(Quiz.name) private readonly quizModel: Model<Quiz>,
    @InjectModel(Question.name)
    private readonly questionModel: Model<Question>,
    @InjectModel(Attempt.name)
    private readonly attemptModel: Model<Attempt>,
    @InjectModel(ResultatQuestion.name)
    private readonly resultatModel: Model<ResultatQuestion>,
  ) {}

  async onModuleInit() {
    if (process.env.SEED_DB !== 'true') {
      this.logger.log('Seed désactivé (SEED_DB != true)');
      return;
    }
    await this.seed();
  }

  async seed() {
    this.logger.log('Début du seed de démo...');

    // Supprimer les données de démo précédentes (idempotent)
    await this.userModel.deleteMany({
      email: { $in: ['formateur.demo@quizcore.local', 'apprenant.demo@quizcore.local'] },
    });
    await this.classeModel.deleteMany({ name: /^Classe Demo/ });
    await this.invitationModel.deleteMany({});
    await this.quizModel.deleteMany({ titre: /^Quiz démo/ });
    await this.questionModel.deleteMany({ enonce: /^Combien|^Quels|^Expliquez/ });
    await this.attemptModel.deleteMany({});
    await this.resultatModel.deleteMany({});

    const hash = (pw: string) => bcrypt.hash(pw, 10);

    // 1) Créer le formateur
    const formateur = await this.userModel.create({
      name: 'Formateur Demo',
      email: 'formateur.demo@quizcore.local',
      password: await hash('demo1234'),
      role: 'formateur',
    });
    this.logger.log(`Formateur créé : ${formateur.email}`);

    // 2) Créer l'apprenant
    const apprenant = await this.userModel.create({
      name: 'Apprenant Demo',
      email: 'apprenant.demo@quizcore.local',
      password: await hash('demo1234'),
      role: 'apprenant',
    });
    this.logger.log(`Apprenant créé : ${apprenant.email}`);

    // 3) Créer une classe appartenant au formateur
    const classe = await this.classeModel.create({
      name: 'Classe Demo - Mathématiques',
      description: 'Classe de démonstration pour QuizCore',
      code: 'DEMO01',
      formateur: formateur._id,
      members: [],
    });
    this.logger.log(`Classe créée : ${classe.name} (code ${classe.code})`);

    // 4) Invitation acceptée : l'apprenant rejoint la classe
    await this.invitationModel.create({
      classe: classe._id,
      apprenant: apprenant._id,
      statut: 'acceptee',
    });
    classe.members.push(apprenant._id);
    await classe.save();
    this.logger.log(`Apprenant inscrit dans la classe`);

    // 5) Créer un quiz mixte, publié
    const quiz = await this.quizModel.create({
      titre: 'Quiz démo - Évaluation mixte',
      description: 'QCM + question à réponse libre',
      statut: 'publie',
      classe: classe._id,
    });
    this.logger.log(`Quiz publié : ${quiz.titre}`);

    // 6) Questions
    // QCM 1 : choix unique, 1 bonne réponse
    const q1 = await this.questionModel.create({
      quiz: quiz._id,
      type: 'qcm',
      enonce: 'Combien font 2 + 2 ?',
      points: 3,
      choix: [
        { texte: '3', correct: false },
        { texte: '4', correct: true },
      ],
      choixUnique: true,
    });

    // QCM 2 : choix multiple, 2 bonnes réponses
    const q2 = await this.questionModel.create({
      quiz: quiz._id,
      type: 'qcm',
      enonce: 'Quels nombres sont pairs ?',
      points: 4,
      choix: [
        { texte: '1', correct: false },
        { texte: '2', correct: true },
        { texte: '3', correct: false },
        { texte: '4', correct: true },
      ],
      choixUnique: false,
    });

    // Explain : réponse libre
    const q3 = await this.questionModel.create({
      quiz: quiz._id,
      type: 'explain',
      enonce: 'Expliquez pourquoi 2 + 2 = 4.',
      points: 3,
      consigneCorrection: "L'élève doit mentionner l'addition de base",
    });
    this.logger.log(`3 questions créées (2 QCM + 1 Explain)`);

    // 7) Tentative de l'apprenant
    const attempt = await this.attemptModel.create({
      apprenant: apprenant._id,
      quiz: quiz._id,
      reponses: [
        { questionId: q1._id, valeur: ['4'] }, // bonne réponse
        { questionId: q2._id, valeur: ['2', '4'] }, // bonnes réponses
        { questionId: q3._id, valeur: 'Parce que deux plus deux égalent quatre.' },
      ],
      statut: 'en_attente',
      soumiseA: new Date(),
    });
    this.logger.log(`Tentative soumise par ${apprenant.email}`);

    // 8) Correction auto QCM (ensemble exact, pas de point partiel)
    // QCM 1 : ['4'] == ['4'] → bon, 3 pts
    await this.resultatModel.create({
      attempt: attempt._id,
      question: q1._id,
      type: 'qcm',
      pointsObtenus: 3,
      pointsMax: 3,
      bon: true,
      reponseEleve: ['4'],
    });

    // QCM 2 : ['2','4'] == ['2','4'] → bon, 4 pts
    await this.resultatModel.create({
      attempt: attempt._id,
      question: q2._id,
      type: 'qcm',
      pointsObtenus: 4,
      pointsMax: 4,
      bon: true,
      reponseEleve: ['2', '4'],
    });

    // 9) Le formateur note l'Explain
    await this.resultatModel.create({
      attempt: attempt._id,
      question: q3._id,
      type: 'explain',
      pointsObtenus: 3,
      pointsMax: 3,
      bon: true,
      reponseEleve: "Parce que deux plus deux égalent quatre.",
      commentaire: "Bonne explication, réponse complète.",
    });

    // Passer la tentative en terminée
    attempt.statut = 'terminee';
    await attempt.save();

    const totalObtenus = 3 + 4 + 3; // 10
    const totalMax = 3 + 4 + 3; // 10
    const pourcentage = Math.round((totalObtenus / totalMax) * 100); // 100%

    this.logger.log('Score final calculé :');
    this.logger.log(`  Total : ${totalObtenus} / ${totalMax} (${pourcentage}%)`);
    this.logger.log('Seed de démo terminé avec succès !');
    this.logger.log(
      `Connectez-vous avec ${apprenant.email} / demo1234 pour voir vos résultats.`,
    );
  }
}
