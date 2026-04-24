import { IBook } from './book.type';

export interface IBookWithAuthor extends IBook {
    author_email: string;
}