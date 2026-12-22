import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import bcrypt from 'bcryptjs';
import { HydratedDocument } from 'mongoose';
import { Role } from '../enums/role.enum.js';

export const BCRYPT_SALT_ROUNDS = 10;

export type UserDocument = HydratedDocument<User>;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
}

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ type: String, required: true, trim: true })
  name: string;

  @Prop({
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true,
  })
  email: string;

  @Prop({ type: String, required: true, select: false })
  password: string;

  @Prop({
    type: String,
    enum: Object.values(Role),
    default: Role.APPRENANT,
    required: true,
  })
  role: Role;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.pre('save', async function () {
  if (this.isModified('email') && typeof this.email === 'string') {
    this.email = normalizeEmail(this.email);
  }
  if (this.isModified('password') && typeof this.password === 'string') {
    this.password = await hashPassword(this.password);
  }
});

UserSchema.set('toJSON', {
  transform: (_doc, ret) => {
    const record = ret as unknown as Record<string, unknown>;
    delete record.password;
    delete record.__v;
    return ret;
  },
});
