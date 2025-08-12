import { 
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { createTransport, SendMailOptions, Transporter } from 'nodemailer';

export const sendEmail = async (data: SendMailOptions) => {
  try {
    if (!data.to && !data.cc && !data.bcc) {
      throw new BadRequestException('missing email designation');
    }
    
    if (!data.html && !data.text && !data.attachments?.length) {
      throw new BadRequestException('missing email content');
    }
    const transporter: Transporter = createTransport({
      host: 'smtp.gmail.email',
      service: 'gmail',
      port: 587,
      secure: false, // true for port 465, false for other ports
      auth: {
        user: process.env.EMAIL,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
    
    const info = await transporter.sendMail({
      from: `"Route" <${process.env.EMAIL}>`, // sender address
      ...data
    });
    
    console.log('Message sent: %s', info.messageid);
    
  } catch(error) {
    throw new InternalServerErrorException(error)
  }
}
