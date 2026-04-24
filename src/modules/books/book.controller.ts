import { Request, Response } from 'express';
import { BookService } from './book.service';
import { CreateBookDto } from './dto/create.book.dto';
import { UpdateBookDto } from './dto/update.book.dto';


const bookService = new BookService();

export class BookController {
    
    // GET /books?page=1&limit=10 - получение с пагинацией
    async getPaginated(req: Request, res: Response) {
        try {
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;
            
            const result = await bookService.getPaginated(page, limit);
            res.json(result);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }

    // GET /books/author/:authorId - книги по id автора
    async getByAuthor(req: Request, res: Response) {
        try {
            const authorId = parseInt(req.params.authorId as string);
            
            if (isNaN(authorId)) {
                return res.status(400).json({ error: 'Invalid author ID' });
            }
            
            const books = await bookService.getByAuthorId(authorId);
            res.json(books);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }

    // GET /books/:id - получение одной книги
    async getOne(req: Request, res: Response) {
        try {
            const id = parseInt(req.params.id as string);
            
            if (isNaN(id)) {
                return res.status(400).json({ error: 'Invalid book ID' });
            }
            
            const book = await bookService.getOne(id);
            if (!book) {
                return res.status(404).json({ error: 'Book not found' });
            }
            
            res.json(book);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }

    // POST /books - создание книги
    async create(req: Request, res: Response) {
        try {
            const dto: CreateBookDto = req.body;
            
            // Валидация
            if (!dto.title) {
                return res.status(400).json({ error: 'Title is required' });
            }
            
            if (!dto.authorId) {
                return res.status(400).json({ error: 'Author ID is required' });
            }
            
            const book = await bookService.create(dto);
            res.status(201).json(book);
        } catch (error: any) {
            // Обработка ошибки внешнего ключа (автор не существует)
            if (error.message.includes('foreign key')) {
                return res.status(400).json({ error: 'Author not found' });
            }
            res.status(400).json({ error: error.message });
        }
    }

    // PUT /books/:id - обновление книги
    async update(req: Request, res: Response) {
        try {
            const id = parseInt(req.params.id as string);
            const dto: UpdateBookDto = req.body;
            
            if (isNaN(id)) {
                return res.status(400).json({ error: 'Invalid book ID' });
            }
            
            // Проверяем права доступа (только автор может редактировать)
            const user = (req as any).user;
            const canModify = await bookService.canUserModify(id, user.id);
            
            if (!canModify) {
                return res.status(403).json({ error: 'You can only edit your own books' });
            }
            
            const book = await bookService.update(id, dto);
            if (!book) {
                return res.status(404).json({ error: 'Book not found' });
            }
            
            res.json(book);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }

    // DELETE /books/:id - удаление книги
    async delete(req: Request, res: Response) {
        try {
            const id = parseInt(req.params.id as string);
            
            if (isNaN(id)) {
                return res.status(400).json({ error: 'Invalid book ID' });
            }
            
            // Проверяем права доступа (только автор может удалить)
            const user = (req as any).user;
            const canModify = await bookService.canUserModify(id, user.id);
            
            if (!canModify) {
                return res.status(403).json({ error: 'You can only delete your own books' });
            }
            
            const deleted = await bookService.delete(id);
            if (!deleted) {
                return res.status(404).json({ error: 'Book not found' });
            }
            
            res.status(204).send();
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }
}