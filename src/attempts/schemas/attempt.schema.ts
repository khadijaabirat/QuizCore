import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

export type AttemptStatut = 'en_attente' | 'terminee';

// Une réponse d'une question d'un quiz (QCM: tableau de textes sélectionnés,
// Explain: texte libre)
@Schema({ _id: false })
export class Reponse {
  @Prop({ type: Types.ObjectId, required: true })
  questionId: Types.ObjectId;

  @Prop({ required: true })
  valeur: any; // string[] (QCM) | string (Explain)
}

export const ReponseSchema = SchemaFactory.createForClass(Reponse);

// QUIZ-43 : une tentative est unique par couple apprenant/quiz.
// Elle reste "en_attente" tant que les questions Explain ne sont pas corrigées.
@Schema({ timestamps: true, collection: 'attempts' })
export class Attempt {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  apprenant: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Quiz', required: true })
  quiz: Types.ObjectId;

  @Prop({ type: [ReponseSchema], default: [] })
  reponses: Reponse[];

  @Prop({
    type: String,
    enum: ['en_attente', 'terminee'],
    default: 'en_attente',
    required: true,
  })
  statut: AttemptStatut;

  @Prop()
  soumiseA?: Date;
}

export const AttemptSchema = SchemaFactory.createForClass(Attempt);
