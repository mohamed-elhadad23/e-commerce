import { Injectable } from '@nestjs/common';
import { delay, Observable, of } from 'rxjs';
import { UserDocument } from 'src/DB/model/User.model';
import { date } from 'zod';

@Injectable()
export class UserService {
profile(user:UserDocument):Observable<any>{
console.log({SU:user})
    return of({message:'Done',date:{user}}).pipe(delay(1000))
}
}
