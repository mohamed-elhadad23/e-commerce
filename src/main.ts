import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as chalk from 'chalk';
import * as express from 'express';
import { resolve } from 'path';

 
async function bootstrap() {
  const port:number | string = process.env.PORT ?? 3000;
  const app = await NestFactory.create(AppModule);
//port 5000 env الي شغال
app.enableCors();
app.use('/order/webhook',express.raw({type:'application/json'}))

  app.use('/uploads',express.static(resolve('/uploads'))); 

  await app.listen(port,()=>{
    console.log(chalk.cyanBright( `server is running on port ${port} 🚀
      :) `));
  });
}

bootstrap();

