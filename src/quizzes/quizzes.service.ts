import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Quiz } from './schemas/quiz.schema.js';
import { Question } from '../questions/schemas/question.schema.js';
import { CreateQuizDto } from './dto/create-quiz.dto.js';
import { UpdateQuizDto } from './dto/update-quiz.dto.js';
import { ClassesService } from '../classes/classes.service.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import { assertIsOwner } from '../common/ownership/ownership.util.js';

@Injectable()
export class QuizzesService {
  constructor(
    @InjectModel(Quiz.name)
    private readonly quizModel: Model<Quiz>,
    @InjectModel(Question.name)
    private readonly questionModel: Model<Question>,
    private readonly classesService: ClassesService,
  ) {}

  // Vérifie que le quiz existe ET appartient bien au formateur connecté
  // (le propriétaire = le formateur de sa classe, voir QUIZ-20)
  private async findOneOwned(id: string, formateur: AuthUser) {
    const quiz = await this.quizModel.findById(id).exec();
    if (!quiz) {
      throw new NotFoundException('Quiz introuvable');
    }

    const classe = await this.classesService.findById(quiz.classe.toString());
    assertIsOwner(classe.formateur.toString(), formateur);

    return quiz;
  }

  // POST /quizzes : créer un quiz en brouillon dans ma classe
  async create(dto: CreateQuizDto, formateur: AuthUser) {
    const classe = await this.classesService.findOneMine(dto.classeId, formateur);

    return this.quizModel.create({
      titre: dto.titre,
      description: dto.description,
      classe: classe._id,
      statut: 'brouillon',
    });
  }

  // GET /quizzes : uniquement les quiz de mes classes
  async findMine(formateur: AuthUser) {
    const mesClasses = await this.classesService.findMine(formateur);
    const ids = mesClasses.map((c) => c._id);

    return this.quizModel
      .find({ classe: { $in: ids } })
      .populate('classe')
      .sort({ createdAt: -1 })
      .exec();
  }

  // GET /quizzes/:id
  async findOneMine(id: string, formateur: AuthUser) {
    const quiz = await this.findOneOwned(id, formateur);
    return quiz.populate('classe');
  }

  // QUIZ-41 : après publication (ou clôture), le contenu du quiz est figé
  // → impossible de modifier le titre/description ni les questions associées.
  private async ensureBrouillon(id: string, formateur: AuthUser) {
    const quiz = await this.findOneOwned(id, formateur);
    if (quiz.statut !== 'brouillon') {
      throw new ConflictException(
        'Ce quiz est publié ou clôturé : son contenu ne peut plus être modifié',
      );
    }
    return quiz;
  }

  // PATCH /quizzes/:id : modifiable seulement en brouillon
  async updateMine(id: string, dto: UpdateQuizDto, formateur: AuthUser) {
    const quiz = await this.ensureBrouillon(id, formateur);

    if (dto.titre !== undefined) quiz.titre = dto.titre;
    if (dto.description !== undefined) quiz.description = dto.description;

    await quiz.save();
    return quiz;
  }

  // PATCH /quizzes/:id/publier : brouillon -> publie
  // (le contrôle "au moins 1 question" sera renforcé en QUIZ-40)
  async publier(id: string, formateur: AuthUser) {
    const quiz = await this.findOneOwned(id, formateur);

    if (quiz.statut !== 'brouillon') {
      throw new ConflictException('Seul un quiz brouillon peut être publié');
    }

    // QUIZ-40 : au moins une question avant publication
    const nbQuestions = await this.questionModel
      .countDocuments({ quiz: quiz._id })
      .exec();
    if (nbQuestions === 0) {
      throw new ConflictException(
        'Impossible de publier : ce quiz ne contient aucune question',
      );
    }

    quiz.statut = 'publie';
    await quiz.save();
    return quiz;
  }

  // PATCH /quizzes/:id/cloturer : brouillon/publie -> cloture (définitif)
  async cloturer(id: string, formateur: AuthUser) {
    const quiz = await this.findOneOwned(id, formateur);

    if (quiz.statut === 'cloture') {
      throw new ConflictException('Ce quiz est déjà clôturé');
    }

    quiz.statut = 'cloture';
    await quiz.save();
    return quiz;
  }
}
