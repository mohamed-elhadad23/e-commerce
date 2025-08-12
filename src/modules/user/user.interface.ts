import { GenderTypes, RoleTypes } from "src/DB/model/User.model";


export interface IUser {
    username?: string;

    firstName: string;

    lastName: string;

    email: string;
    password: string;

    phone: string;

    address: string;

    DOB?: Date;
    confirmEmail?: Date;

    changeCredentialTime?: Date;

    confirmEmailOTP?: string;

    gender: GenderTypes;
    role: RoleTypes;

    createdAt?: Date;
    updatedAt?: Date;
}