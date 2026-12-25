import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { HydratedDocument, Model, Types } from 'mongoose';
import { Classe, generateClasseCode } from './schemas/classe.schema.js';
import { CreateClasseDto } from './dto/create-classe.dto.js';
import { UpdateClasseDto } from './dto/update-classe.dto.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import { assertIsOwner } from '../common/ownership/ownership.util.js';

@Injectable()
export class ClassesService {
  constructor(
    @InjectModel(Classe.name)
    private readonly classeModel: Model<Classe>,
  ) {}

  // POST /classes : créer MA classe (le code est généré automatiquement)
  async create(maClasse: CreateClasseDto, formateur: AuthUser) {
    // On génère un code, on vérifie qu'il n'existe pas déjà (max 5 essais)
    let code = generateClasseCode();
    for (let i = 0; i < 5; i++) {
      const existe = await this.classeModel.findOne({ code }).exec();
      if (!existe) break;
      code = generateClasseCode();
    }

    return this.classeModel.create({
      name: maClasse.name,
      description: maClasse.description,
      code,
      formateur: formateur.id,
      members: [],
    });
  }

  // GET /classes : lister UNIQUEMENT mes classes
  async findMine(formateur: AuthUser) {
    return this.classeModel.find({ formateur: formateur.id }).exec();
  }

  // GET /classes/:id : une classe seulement si elle est à moi
  async findOneMine(id: string, formateur: AuthUser) {
    const classe = await this.classeModel.findById(id).exec();
    if (!classe) {
      throw new NotFoundException('Classe introuvable');
    }
    assertIsOwner(classe.formateur.toString(), formateur);
    return classe;
  }

  // Trouver une classe par id (404 si elle n'existe pas)
  async findById(id: string) {
    const classe = await this.classeModel.findById(id).exec();
    if (!classe) {
      throw new NotFoundException('Classe introuvable');
    }
    return classe;
  }

  // Ajouter un membre SANS doublon (utilisé quand une invitation est acceptée)
  async addMember(classeId: string, apprenantId: string) {
    const classe = await this.findById(classeId);

    const dejaMembre = classe.members.some(
      (m) => m.toString() === apprenantId,
    );
    if (dejaMembre) {
      return classe; // déjà membre : on ne rajoute rien
    }

    classe.members.push(new Types.ObjectId(apprenantId));
    await classe.save();
    return classe;
  }

  // PATCH /classes/:id : modifier nom/description de MA classe
  async updateMine(id: string, dto: UpdateClasseDto, formateur: AuthUser) {
    const classe: HydratedDocument<Classe> = await this.findOneMine(id, formateur);

    if (dto.name !== undefined) classe.name = dto.name;
    if (dto.description !== undefined) classe.description = dto.description;

    await classe.save();
    return classe;
  }
}
