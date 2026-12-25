import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
} from '@nestjs/common';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';

/**
 * QUIZ-54 : pipe de validation réutilisable pour les DTOs (corps de requête
 * et paramètres d'URL imbriqués).
 * - Transforme l'objet brut en instance de la classe DTO
 * - Valide avec class-validator
 * - Lance une 400 avec les détails si invalide
 */
@Injectable()
export class ValidationPipe implements PipeTransform<any> {
  async transform(value: any, metadata: ArgumentMetadata) {
    if (!metadata.metatype || !this.isValidationNeeded(metadata.metatype)) {
      return value;
    }

    const object = plainToClass(metadata.metatype, value);
    const errors = await validate(object, {
      whitelist: true,
      forbidNonWhitelisted: true,
      forbidUnknownValues: true,
    });

    if (errors.length > 0) {
      const messages = errors.flatMap((e) => {
        const constraints = e.constraints ?? {};
        return Object.values(constraints).map((c) => `${e.property}: ${c}`);
      });
      throw new BadRequestException({
        message: 'Données invalides',
        errors: messages,
      });
    }

    return object;
  }

  private isValidationNeeded(metatype: any): boolean {
    const types = [String, Boolean, Number, Array, Object];
    return !types.includes(metatype);
  }
}
