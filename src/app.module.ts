import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { resolve, join } from 'node:path';
import { MongooseModule } from '@nestjs/mongoose';
import { UserModule } from './modules/user/user.module';
import { GlobalAuthenticationModule } from './modules/authentication.global.modules';
import { CategoryModule } from './modules/category/category.module';
import { CartModule } from './modules/cart/cart.module';
import { OrderModule } from './modules/order/order.module';
import { GatewayModule } from './modules/gateway/gateway.module';
import { CacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-store';
import { createKeyv } from '@keyv/redis';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { AuthenticationModule } from './modules/auth/auth.module';
import { BlogModule } from './modules/blog/blog.module';
import { ProdectModule } from './modules/prodect/prodect.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: resolve('./config/.env.dev'),
      isGlobal: true,
    }),
    MongooseModule.forRoot(process.env.DB_URI || 'mongodb://localhost/neste-commerce'),
    
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
    }),
    CacheModule.registerAsync({
      useFactory: async () => {
        return {
          store: createKeyv('redis://localhost:6379'),
        };
      },
      isGlobal: true,
    }),
    GlobalAuthenticationModule,
    AuthenticationModule,
    BlogModule,
    ProdectModule,
    UserModule,
    CategoryModule,
    CartModule,
    OrderModule,
    GatewayModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})

export class AppModule {}
