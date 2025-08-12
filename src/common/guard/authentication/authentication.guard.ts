import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { console } from 'inspector';
import { Observable } from 'rxjs';
import { TokenService } from 'src/common/service/token.service';
import { User, UserDocument } from 'src/DB/model/User.model';


export interface IAuthReq extends Request{
    user:UserDocument
}
@Injectable()
export class AuthenticationGuard implements CanActivate {
  constructor(private readonly tokenService: TokenService) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    console.log({ context });
    
    let authorization = undefined;
    switch (context['contextType']) {
      case 'ws':
        authorization = 
          context.switchToWs().getClient().handshake?.auth?.authorization ||
          context.switchToWs().getClient().handshake?.headers?.authorization;
        console.log({ client: authorization });
        if (authorization) {
          context.switchToWs().getClient().user = 
            await this.tokenService.verifyToken({ authorization });
        }
        break;
      case 'http':
        authorization = context.switchToHttp().getRequest()
          .headers.authorization;
        console.log(authorization);
        if (authorization) {
          context.switchToHttp().getRequest().user = 
            await this.tokenService.verifyToken({ authorization });
        }

        break;
        case 'graphql':
          authorization = GqlExecutionContext.create(context).getContext().req.headers?.authorization;
          if (authorization) {
            GqlExecutionContext.create(context).getContext().req.user =
             await this.tokenService.verifyToken({ authorization });
          }
           
          break
      
      default:
        break;
    }
  if (!authorization) {
    return false;
  }
    return true;
  }
}
