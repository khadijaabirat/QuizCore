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
import { assertIsOwner } from '../common/ownership/ownership.util.js';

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

  // Contrôles communs accepter/refuser : mon invitation, encore en attente
  private async findMyPendingInvitation(id: string, apprenant: AuthUser) {
    const invitation = await this.invitationModel.findById(id).exec();
    if (!invitation) {
      throw new NotFoundException('Invitation introuvable');
    }

    // Seul le destinataire peut répondre (propriété de la ressource)
    assertIsOwner(invitation.apprenant.toString(), apprenant);

    if (invitation.statut !== 'en_attente') {
      throw new ConflictException('Cette invitation a déjà été traitée');
    }

    return invitation;
  }

  // POST /invitations/:id/accepter : l'apprenant accepte SON invitation
  async accept(id: string, apprenant: AuthUser) {
    const invitation = await this.findMyPendingInvitation(id, apprenant);

    // Inscrire l'apprenant dans la classe (sans doublon, voir ClassesService)
    await this.classesService.addMember(
      invitation.classe.toString(),
      apprenant.id,
    );

    invitation.statut = 'acceptee';
    await invitation.save();
    return invitation;
  }

  // POST /invitations/:id/refuser : statut seulement, AUCUNE inscription
  async refuse(id: string, apprenant: AuthUser) {
    const invitation = await this.findMyPendingInvitation(id, apprenant);

    invitation.statut = 'refusee';
    await invitation.save();
    return invitation;
  }

  // GET /invitations/envoyees : invitations de MES classes uniquement
  async findEnvoyees(formateur: AuthUser) {
    const mesClasses = await this.classesService.findMine(formateur);
    const ids = mesClasses.map((c) => c._id);

    return this.invitationModel
      .find({ classe: { $in: ids } })
      .populate('classe')
      .populate({ path: 'apprenant', select: '-password' })
      .sort({ createdAt: -1 })
      .exec();
  }

  // GET /invitations/recues : invitations reçues par l'apprenant connecté
  async findRecues(apprenant: AuthUser) {
    return this.invitationModel
      .find({ apprenant: apprenant.id })
      .populate('classe')
      .populate({ path: 'apprenant', select: '-password' })
      .sort({ createdAt: -1 })
      .exec();
  }
}
