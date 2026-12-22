import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { describe, expect, it } from 'vitest';
import { Role } from '../enums/role.enum.js';
import {
  hashPassword,
  normalizeEmail,
  User,
  UserSchema,
} from './user.schema.js';

describe('User schema (QUIZ-13)', () => {
  const UserModel = mongoose.model('UserSchemaTest', UserSchema);

  it('normalise les emails (trim + minuscules)', () => {
    expect(normalizeEmail('  Abir.At.Khadija@Gmail.COM ')).toBe(
      'abir.at.khadija@gmail.com',
    );
  });

  it('hache le mot de passe avec bcrypt', async () => {
    const hash = await hashPassword('Secret123!');
    expect(hash).not.toBe('Secret123!');
    expect(await bcrypt.compare('Secret123!', hash)).toBe(true);
    expect(await bcrypt.compare('wrong', hash)).toBe(false);
  });

  it('definit role APPRENANT par defaut et valide les champs obligatoires', async () => {
    const valid = new UserModel({ name: 'Khadija', email: 'a@b.com', password: 'hash' });
    expect(valid.role).toBe(Role.APPRENANT);
    await expect(valid.validate()).resolves.toBeUndefined();

    const missing = new UserModel({});
    await expect(missing.validate()).rejects.toThrow(/name|email|password/);
  });

  it('rejette un role invalide', async () => {
    const doc = new UserModel({
      name: 'Khadija',
      email: 'a@b.com',
      password: 'hash',
      role: 'ADMIN',
    });
    await expect(doc.validate()).rejects.toThrow(/role/);
  });

  it('declarer un index unique sur email', () => {
    expect(UserSchema.path('email').options.unique).toBe(true);
    expect(UserSchema.path('password').options.select).toBe(false);
  });

  it('exclut le mot de passe de toJSON', () => {
    const doc = new UserModel({
      name: 'Khadija',
      email: 'a@b.com',
      password: 'hash',
      role: Role.FORMATEUR,
    });
    const json = doc.toJSON() as Record<string, unknown>;
    expect(json.password).toBeUndefined();
    expect(json.__v).toBeUndefined();
    expect(json.email).toBe('a@b.com');
    expect(json.role).toBe(Role.FORMATEUR);
  });
});
