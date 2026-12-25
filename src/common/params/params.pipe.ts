import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
} from '@nestjs/common';

/**
 * QUIZ-54 : validation des paramètres d'URL (quizId, questionId, attemptId, etc.)
 * Vérifie que l'id est un ObjectId MongoDB valide (24 hexadécimaux).
 */
@Injectable()
export class ParamsPipe implements PipeTransform<any> {
  transform(value: any, metadata: ArgumentMetadata) {
    if (metadata.type !== 'param') {
      return value;
    }

    const id = String(value);
    const objectIdRegex = /^[0-9a-fA-F]{24}$/;
    if (!objectIdRegex.test(id)) {
      throw new BadRequestException({
        message: `L'identifiant '${metadata.data}' est invalide`,
        errors: [`${metadata.data}: doit être un ObjectId MongoDB valide`],
      });
    }

    return id;
  }
}
