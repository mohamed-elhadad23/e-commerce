import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Observable } from 'rxjs';
import { rolesKey } from 'src/common/decorators/roles.decorators';
import { RoleTypes } from 'src/DB/model/User.model';
import { UserDocument } from 'src/DB/model/User.model';

@Injectable()
export class AuthorizationGuard implements CanActivate {

  constructor(private readonly reflector:Reflector) {}
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const requiredRoles = this.reflector?.getAllAndOverride<RoleTypes[]>(rolesKey, 
      [context.getHandler(), context.getClass()]
    );

    let user: UserDocument | undefined = undefined;
    switch (context['contextType']) {
      case 'ws':
        user = context.switchToWs().getClient().user;
        break;
      case 'http':
        user = context.switchToHttp().getRequest().user;
        break;
        //---------------
        case 'graphql':
        user = GqlExecutionContext.create(context).getContext().req.user;
        //-----------
      default:
        break;
    }

    if (!user || !requiredRoles?.includes(user.role)) {
      throw new ForbiddenException('Not Authorized account');
    }

    return true;
  }
}


