import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { UserDocument } from 'src/DB/model/User.model';

export const User = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    let user: UserDocument | undefined;
    switch(ctx['contextType']) {
      case 'http':
        user = ctx.switchToWs().getClient().user
        break;
      case 'graphql':
        user = GqlExecutionContext.create(ctx).getContext().req?.user
        break;
       
        default:
          break;
    }
    return user
  },
);