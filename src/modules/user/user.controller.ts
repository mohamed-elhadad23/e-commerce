import { Controller, Get, Req, SetMetadata, UseGuards, UseInterceptors } from '@nestjs/common';
import { UserService } from './user.service';

import { User } from 'src/common/decorators/user.decorator';
import { RoleTypes, UserDocument } from 'src/DB/model/User.model';
import { AuthorizationGuard } from 'src/common/guard/authorization/authorization.guard';
import { Roles } from 'src/common/decorators/roles.decorators';
import { Auth } from 'src/common/decorators/Auth.decorator';
import { WatchInterceptor } from 'src/common/interceptors/watch.request.interceptor';
@UseInterceptors(WatchInterceptor)
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}


// @Roles([RoleTypes.user])
// @UseGuards(AuthenticationGuard,AuthorizationGuard)


@Auth([RoleTypes.user])
@Get('profile')
profile(@User()user:UserDocument){
  
  return this.userService.profile(user)
}

}
