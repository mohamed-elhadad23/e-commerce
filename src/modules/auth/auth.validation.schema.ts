import { date, z } from 'zod';


export const signUpSchema = z.object({
    username:z.string().min(2).max(50),
    email:z.string().email().optional(),
    password:z
    .string()
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/),
  date:z.object({
    age:z.number(),
}),
    confirmPassword:z.
    string()
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/),
})
.superRefine((o, ctx)=>{
    if(o.password !== o.confirmPassword){
        ctx.addIssue({
            code:z.ZodIssueCode.custom,
            message:"Password and confirm password must be same",
        
        })
    }
})
export type CreateSignupDto = z.infer<typeof signUpSchema>