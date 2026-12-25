import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Classe, ClasseSchema } from './schemas/classe.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Classe.name, schema: ClasseSchema }]),
  ],
})
export class ClassesModule {}
