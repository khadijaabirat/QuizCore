import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

export type QuizStatut = 'brouillon' | 'publie' | 'cloture';

// QUIZ-34 : un quiz appartient à UNE classe.
// Le formateur propriétaire se retrouve via classe.formateur (pas besoin de le répéter ici).
@Schema({ timestamps: true, collection: 'quizzes' })
export class Quiz {
  @Prop({ required: true, trim: true })
  titre: string;

  @Prop({ trim: true })
  description?: string;

  @Prop({
    type: String,
    enum: ['brouillon', 'publie', 'cloture'],
    default: 'brouillon',
    required: true,
  })
  statut: QuizStatut;

  // Lien vers la classe concernée (collection "classes")
  @Prop({ type: Types.ObjectId, ref: 'Classe', required: true })
  classe: Types.ObjectId;
}

export const QuizSchema = SchemaFactory.createForClass(Quiz);
