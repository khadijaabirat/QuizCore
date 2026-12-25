import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Invitation } from './schemas/invitation.schema.js';
import { CreateInvitationDto } from './dto/create-invitation.dto.js';
import { ClassesService } from '../classes/classes.service.js';
import { UsersService } from '../users/users.service.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';

@Injectable()
export class InvitationsService {
  constructor(
    @InjectModel(Invitation.name)
    private readonly invitationModel: Model<Invitation>,
    private readonly classesService: ClassesService,
    private readonly usersService: UsersService,
  ) {}

  // POST /invitations : le formateur invite un apprenant existant dans SA classe
  async create(dto: CreateInvitationDto, formateur: AuthUser) {
    // 1) La classe doit exister ET appartenir au formateur (404 / 403 sinon)
    const classe = await this.classesService.findOneMine(dto.classeId, formateur);

    // 2) L'apprenant doit avoir déjà un compte (on cherche par email)
    const apprenant = await this.usersService.findByEmail(dto.email);
    if (!apprenant) {
      throw new NotFoundException('Aucun compte trouvé avec cet email');
    }
    if (apprenant.role !== 'apprenant') {
      throw new BadRequestException("Cet utilisateur n'est pas un apprenant");
    }

    // 3) Pas d'inscription en double : déjà membre de la classe ?
    const dejaMembre = classe.members.some(
      (m) => m.toString() === apprenant._id.toString(),
    );
    if (dejaMembre) {
      throw new ConflictException('Cet apprenant est déjà dans la classe');
    }

    // 4) Une seule invitation "en_attente" par couple classe/apprenant
    const dejaEnAttente = await this.invitationModel
      .findOne({ classe: classe._id, apprenant: apprenant._id, statut: 'en_attente' })
      .exec();
    if (dejaEnAttente) {
      throw new ConflictException('Une invitation est déjà en attente pour cet apprenant');
    }

    // 5) Créer l'invitation (statut par défaut : "en_attente")
    return this.invitationModel.create({
      classe: classe._id,
      apprenant: apprenant._id,
      statut: 'en_attente',
    });
  }
}
