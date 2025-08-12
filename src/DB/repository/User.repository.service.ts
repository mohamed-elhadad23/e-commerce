import { ConflictException, Injectable } from "@nestjs/common";
import { DataBaseRepository } from "./Database.repository";
import { User, UserDocument, UserModel } from "../model/User.model";
import { InjectModel } from "@nestjs/mongoose";
import { FilterQuery, Model } from "mongoose";
import { date } from "zod";
import { promises } from "dns";


@Injectable()
export class UserRepositoryService<TDocument> extends DataBaseRepository<TDocument> {
constructor(
    @InjectModel(User.name) readonly userModel:Model<TDocument>
){
super(userModel)
}

async checkDuplicatedAccount(data: FilterQuery<TDocument>): Promise<null>{
    const checkUser= await this.findOne({filter: data})

    if(checkUser){
       throw new ConflictException("Email already exist")
    }
    return null


}


}