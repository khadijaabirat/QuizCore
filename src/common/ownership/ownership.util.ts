import { ForbiddenException } from '@nestjs/common';
import type { AuthUser } from '../../auth/guards/jwt-auth.guard.js';

// QUIZ-20 : contrôle d'accès PAR PROPRIÉTÉ de la ressource.
// - assertIsOwner : pour les ressources qui ont un propriétaire
//   (ex. plus tard : une classe/quiz appartient à un formateur précis)
// - assertCanViewUser : règle métier actuelle pour les profils :
//   un apprenant ne voit que SON profil, un formateur peut voir un utilisateur
//   (utile par exemple pour vérifier un apprenant avant de l'inviter).

export function assertIsOwner(ownerId: string, currentUser: AuthUser): void {
  if (ownerId !== currentUser.id) {
    throw new ForbiddenException("Ce n'est pas votre ressource");
  }
}

export function assertCanViewUser(
  targetUserId: string,
  currentUser: AuthUser,
): void {
  if (
    currentUser.role === 'apprenant' &&
    targetUserId !== currentUser.id
  ) {
    throw new ForbiddenException('Vous ne pouvez voir que votre propre profil');
  }
}
