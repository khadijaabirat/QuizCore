import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

export type QuestionType = 'qcm' | 'explain';

// Une proposition d'un QCM (sous-document, pas de collection séparée)
@Schema({ _id: false })
export class Choix {
  @Prop({ required: true, trim: true })
  texte: string;

  @Prop({ default: false })
  correct: boolean;
}

export const ChoixSchema = SchemaFactory.createForClass(Choix);

// QUIZ-37 : une question appartient à UN quiz, barème > 0.
// - qcm : choix[] avec au moins un "correct: true" (validé en QUIZ-38)
// - explain : réponse libre + consigne de correction facultative
@Schema({ timestamps: true, collection: 'questions' })
export class Question {
  @Prop({ type: Types.ObjectId, ref: 'Quiz', required: true, index: true })
  quiz: Types.ObjectId;

  @Prop({ type: String, enum: ['qcm', 'explain'], required: true })
  type: QuestionType;

  @Prop({ required: true, trim: true })
  enonce: string;

  // Barème strictement positif
  @Prop({ required: true, min: 1 })
  points: number;

  // QCM uniquement (vide pour les questions "explain")
  @Prop({ type: [ChoixSchema], default: [] })
  choix: Choix[];

  // QCM uniquement : true = une seule bonne réponse autorisée
  @Prop({ default: false })
  choixUnique: boolean;

  // Explain uniquement (facultatif)
  @Prop({ trim: true })
  consigneCorrection?: string;
}

export const QuestionSchema = SchemaFactory.createForClass(Question);
