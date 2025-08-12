import { CONFIGURABLE_MODULE_ID } from "@nestjs/common/module-utils/constants";
import { FilterQuery, Model, PopulateOptions, UpdateQuery, UpdateWriteOpResult } from "mongoose";

export interface Ipaginate<T> {
            count:number,
            pageSize:number,
            pages:number,
            page:number,
            documents:T[]|[],
}
export abstract class DataBaseRepository<TDocument> {
    protected constructor(protected readonly model: Model<TDocument>) {}



    async find({
        filter,
        select,
        sort,
        page=0,
        populate,
    }: {
        filter?: FilterQuery<TDocument>;
        select?: string;
        sort?: string;
        page?: number;
        populate?: PopulateOptions[];
    }): Promise<TDocument[] | [] | Ipaginate<TDocument>> {
        let query = this.model.find(filter || {});
        if(select){

            select= select.replaceAll(',',' ')
            console.log(select);
            query.select(select)

        }   

        if(sort){

            sort= sort.replaceAll(',',' ')
            console.log(sort);
            query.sort(sort)

        }   

        if(populate){
            query.populate(populate)
        }
        if(!page){
            return await query.exec()
        }
        const limit=10
        const skip=(page-1)*limit
        const count = await this.model.countDocuments(filter || {});
        const pages= Math.ceil(count / limit);
        const documents = await query.skip(skip).limit(limit).exec()
        return{
            count,
            pageSize:limit,
            pages,
            page,
            documents,

        }

        // return await query.exec()     

    }


    async findOne({
        filter,
        populate,
    }: {
        filter?: FilterQuery<TDocument>;
        populate?: PopulateOptions[];
    }
    ): Promise<TDocument | null> {
        const query = this.model.findOne(filter || {});
        return populate ? await query.populate(populate as any) : await query;
    }

    async updateOne({
        filter,
        data,
    }: {
        filter: FilterQuery<TDocument>;
        data:UpdateQuery<TDocument>
    }): Promise<UpdateWriteOpResult> {
        return await this.model.updateOne(filter,data)
    }



    async findOneAndUpdate({
        filter,
        data,
    }: {
        filter: FilterQuery<TDocument>;
        data:UpdateQuery<TDocument>
    }): Promise<TDocument | null> {
        return await this.model.findOneAndUpdate(filter,data,{new:true}) as unknown as TDocument
    }



    async create(data: Partial<TDocument>): Promise<TDocument> {
        return await this.model.create(data)
    } 


    
}
