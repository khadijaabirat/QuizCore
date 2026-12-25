import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

export type InvitationStatut = 'en_attente' | 'acceptee' | 'refusee';

// Une invitation = un formateur propose à UN apprenant de rejoindre SA classe.
// Elle commence toujours "en_attente".
@Schema({ timestamps: true, collection: 'invitations' })
export class Invitation {
  @Prop({ type: Types.ObjectId, ref: 'Classe', required: true })
  classe: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  apprenant: Types.ObjectId;

  @Prop({
    type: String,
    enum: ['en_attente', 'acceptee', 'refusee'],
    default: 'en_attente',
    required: true,
  })
  statut: InvitationStatut;
}

export const InvitationSchema = SchemaFactory.createForClass(Invitation);
