import { OnModuleInit } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { log } from 'console';
import { connect } from 'http2';
import { Types } from 'mongoose';
import { connected } from 'process';
import { Server, Socket } from 'socket.io';
import { Auth } from 'src/common/decorators/Auth.decorator';
import { TokenService } from 'src/common/service/token.service';
import { connectedUsers, RoleTypes, UserDocument } from 'src/DB/model/User.model';

export interface IAuthSocket extends Socket {
 user:UserDocument
}
@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: 'chat',
})
export class RealtimeGateway
 implements OnGatewayInit,OnGatewayConnection,OnGatewayDisconnect{
  @WebSocketServer()
  private server: Server;
  constructor(private tokenService:TokenService) {}

afterInit(server: Server) {
    console.log(`Chat start 📞`)
  }
  
  destructAuthorization(client: Socket):string {
    return client.handshake.auth?.authorization || client.handshake.headers?.authorization
  }
    
  async handleConnection(client: Socket):Promise<void> {
    try {
        console.log(client);
        const authorization = this.destructAuthorization(client);
        console.log({authorization});
        const user = await this.tokenService.verifyToken({authorization})
        console.log({user})
        client['user'] = user;
        connectedUsers.set(user._id.toString(), client.id);
        log({connectedUsers});
    } catch (error) {
        client.emit('exception', error.message || 'fail to connect');
    }
  }

  handleDisconnect(client: IAuthSocket) {
    console.log({c:client['user']});
    connectedUsers.delete(client.user._id.toString());
    console.log(`Client dis-connected ${client.id}`);
  }

@Auth([RoleTypes.user])
  @SubscribeMessage('sayHi')
  sayHi(@MessageBody() body: any, @ConnectedSocket() client: Socket): void {
    try{
    log({ body });
    console.log({client})
    client.emit('sayHi', 'nest to postman')
}catch(error){
  client.emit('exception', error.message || 'fail to connect');
}  
}




//@Auth([RoleTypes.user])
emitStockChanges(
  data:
  {productId:Types.ObjectId;stock:number}
  | {productId:Types.ObjectId;stock:number}[],
):void{
  try{
   this.server.emit('stockChanges',data)
  }catch(error){
    this.server.emit('exception', error.message || 'fail');
  }
}
}