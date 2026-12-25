import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

// QUIZ-23 : une classe appartient à UN formateur,
// elle a un code unique, et une liste de membres (apprenants) au départ vide.
@Schema({ timestamps: true, collection: 'classes' })
export class Classe {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true })
  description?: string;

  @Prop({ required: true, unique: true, trim: true, uppercase: true })
  code: string;

  // Lien vers le formateur propriétaire de la classe (collection "users")
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  formateur: Types.ObjectId;

  // Apprenants inscrits dans la classe (rempli par les invitations, EPIC 3)
  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  members: Types.ObjectId[];
}

export const ClasseSchema = SchemaFactory.createForClass(Classe);

// Petit générateur simple : code aléatoire de 6 caractères (ex. "K7PX2Q")
// Si collision en base (unique), le service réessaiera un autre code (QUIZ-24).
export function generateClasseCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    const index = Math.floor(Math.random() * alphabet.length);
    code += alphabet[index];
  }
  return code;
}
