import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

export type QuestionResultatType = 'qcm' | 'explain';

// Résultat d'une question dans une tentative (persisté pour le calcul final).
@Schema({ timestamps: true, collection: 'resultats_questions' })
export class ResultatQuestion {
  @Prop({ type: Types.ObjectId, ref: 'Attempt', required: true })
  attempt: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Question', required: true })
  question: Types.ObjectId;

  @Prop({
    type: String,
    enum: ['qcm', 'explain'],
    required: true,
  })
  type: QuestionResultatType;

  // Points obtenus par l'élève sur cette question
  @Prop({ required: true, min: 0 })
  pointsObtenus: number;

  // Points maximum de la question (barème)
  @Prop({ required: true, min: 1 })
  pointsMax: number;

  // Vrai si la réponse est entièrement correcte (uniquement significatif pour QCM)
  @Prop({ required: true })
  bon: boolean;

  // Réponse brute de l'élève (tableau de textes QCM | texte Explain)
  @Prop({ required: true })
  reponseEleve: any;

  // Commentaire du formateur (uniquement pour Explain, rempli en QUIZ-49/50)
  @Prop({ trim: true })
  commentaire?: string;
}

export const ResultatQuestionSchema = SchemaFactory.createForClass(ResultatQuestion);
