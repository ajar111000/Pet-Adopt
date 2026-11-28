import mongoose from 'mongoose';
import {pets} from '../src/data/pets.js';
const schema=(fields,collection)=>new mongoose.Schema(fields,{collection,versionKey:false,strict:false});
const models={};
for(const name of ['pets','adoptions','settings','inquiries']) models[name]=mongoose.model(name,schema({id:{type:Number,unique:true,required:true}},name));
models.users=mongoose.model('User',schema({id:{type:Number,unique:true},email:{type:String,unique:true},name:String,password:String},'users'));
models.sessions=mongoose.model('Session',schema({token:{type:String,unique:true},profile:mongoose.Schema.Types.Mixed,expires:{type:Date,index:{expires:0}}},'sessions'));
const savedSchema=schema({user_id:Number,pet_id:Number},'saved');savedSchema.index({user_id:1,pet_id:1},{unique:true});models.saved=mongoose.model('Saved',savedSchema);
models.metadata=mongoose.model('Metadata',schema({key:{type:String,unique:true}},'metadata'));
export const db=models;
export const list=async(table,filter={})=>models[table].find(filter,{_id:0,user_id:0}).lean();
export const put=async(table,id,data)=>models[table].replaceOne({id},{...data,id},{upsert:true});
export async function connect(){
 await mongoose.connect(process.env.MONGODB_URI||'mongodb://127.0.0.1:27017/petadopt',{serverSelectionTimeoutMS:10000});
 await Promise.all(Object.values(models).map(m=>m.init()));
 if(!await models.metadata.exists({key:'seed'})){
 for(const p of pets)await models.pets.updateOne({id:p.id},{$setOnInsert:{...p,condition:'Healthy'}},{upsert:true});
 await models.metadata.updateOne({key:'seed'},{$setOnInsert:{key:'seed'}},{upsert:true});
 }
 console.log('MongoDB connected:',mongoose.connection.name);
}
