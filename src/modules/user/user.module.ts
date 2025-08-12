import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { TokenService } from 'src/common/service/token.service';
import { JwtService } from '@nestjs/jwt';
import { UserRepositoryService } from 'src/DB/repository/User.repository.service';
import { User } from 'src/DB/model/User.model';
import { AuthenticationModule } from '../auth/auth.module';
import { ValidateHeaderMiddelware } from 'src/common/middleware/service/validateHeder.middelware';
import path from 'path';

@Module({
  imports:[],
  controllers: [UserController],
  providers: [UserService],
})
export class UserModule {
configure(consumer:MiddlewareConsumer){

  consumer
  .apply(ValidateHeaderMiddelware)
  .exclude({
    path:'user/profile',
    method:RequestMethod.POST}
  )
  .forRoutes(
    UserController,
  )
  }
}



