import { BadRequestException, CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { boolean } from 'zod';

@Injectable()
export class MulterValidationInterceptor implements NestInterceptor {

 constructor(public mainkey?:string){
  this.mainkey=mainkey||'file'
 }
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
   const req = context.switchToHttp().getRequest()
   console.log({fff:req.files , file:req.file})

   console.log(Object.values(req.files))

   console.log({key:this.mainkey})
  // if(this.checkRequired){
   if(!req.files && 
    (!req.files ||
       !Object.values(req.files).length || 
      !req.files[`${this.mainkey}`])){
    throw new BadRequestException("Missing file")
   }
 // }
    return next.handle();
  }
}

