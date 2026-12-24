import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
export type UserRole='formateur'|'apprenant';
@Schema()
export class User{
    @Prop({required:true,trim:true})
    name:string;
    @Prop({required:true,unique:true,lowercase:true,trim:true})
    email:string;
    @Prop({required:true, trim:true})
    password:string;
    @Prop({required:true })
    role:UserRole;
}

export const UserSchema = SchemaFactory.createForClass(User);

