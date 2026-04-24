import { IUser } from './user.type';


export interface IUserWithPassword extends IUser {
    password: string; 
}