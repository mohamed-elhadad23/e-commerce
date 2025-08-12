import { BadRequestException } from "@nestjs/common"
import { MulterOptions } from "@nestjs/platform-express/multer/interfaces/multer-options.interface"
import { diskStorage } from "multer"
import { resolve } from "path"
import { Request } from "express"
import { existsSync, mkdirSync } from "fs"

export const validationFile={
  image:['image/jpeg','image/png','image/gif'],
  file:['plain/text','application/json']
}

export const localMulterOptions =({
  path= 'public',
  validation=[],
  fileSize=1024*1024,
}:{
  path?:string,
  validation?:string[],
  fileSize?:number,
}

):MulterOptions=>{
let basePath=`uploads/${path}`


return{
        storage:diskStorage({
        destination: (
        req:Request,
          fille:Express.Multer.File,
          callback:Function,
        )=>{
          let fullPath = resolve(`./${basePath}`)
          if (!existsSync(fullPath)){
            mkdirSync(fullPath)
        }
          callback(null,fullPath)
        },
        filename(req:Request,file:Express.Multer.File,callback:Function){
          const originalPath=Date.now()+'_'+ file.originalname
          file['finalPath']=`${basePath}/${req['user']._id}/${originalPath}`
          callback(null,originalPath)
        },
      }),
      fileFilter: (
        req:Request,
        file:Express.Multer.File,
        callback:Function,
      )=>{
        if(!['image/jpeg'].includes(file.mimetype)){
        return callback(
          new BadRequestException('In-valid file format'),
          false,
        )  
        }
        return callback(null,true)
      },
      limits:{
        fileSize

      }

    }
}
