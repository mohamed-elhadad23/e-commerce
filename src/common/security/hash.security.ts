import { hashSync } from "bcrypt";



export const generateHash=(plaintext:string,salt:number=parseInt(process.env.SALT || '10')):string=>{
    return hashSync(plaintext,salt)
}

export const compareHash= (plaintext:string,hashValue:string):string=>{
    return hashSync(plaintext,hashValue)
}