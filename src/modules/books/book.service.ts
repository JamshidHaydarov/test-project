import { BookRepository } from './book.repository';
import { IBook } from './types/book.type';
import { IBookWithAuthor } from './types/book.type.author';
import { CreateBookDto } from './dto/create.book.dto';
import { UpdateBookDto } from './dto/update.book.dto';
import { toBookResponse, BookResponseDto } from './dto/response.book.dto';
import { PaginatedBooksDto } from './dto/paginated.book.dto';
import { UserService } from '../users/user.service';

export class BookService {
    private repository = new BookRepository();
    private userService = new UserService();

    // Получение книг с пагинацией
    async getPaginated(page: number, limit: number): Promise<PaginatedBooksDto> {
        // Валидация параметров
        page = Math.max(1, page);
        limit = Math.min(100, Math.max(1, limit));
        
        const offset = (page - 1) * limit;
        
        const [books, total] = await Promise.all([
            this.repository.findAllPaginated(limit, offset),
            this.repository.getTotalCount()
        ]);
        
        return {
            page,
            limit,
            total,
            books: books.map(toBookResponse)
        };
    }

    // Получение книг по id автора
    async getByAuthorId(authorId: number): Promise<BookResponseDto[]> {
        const books = await this.repository.findByAuthorId(authorId);
        // Для книг без JOIN с email автора, можно получить дополнительно
        // Но в задании этого не требуется, достаточно просто списка книг
        return books.map(book => ({
            id: book.id,
            title: book.title,
            authorId: book.author_id,
            createdAt: book.created_at
        }));
    }

    // Получение одной книги
    async getOne(id: number): Promise<BookResponseDto | null> {
        const book = await this.repository.findById(id);
        if (!book) return null;
        return toBookResponse(book);
    }

    // Создание книги
    async create(dto: CreateBookDto): Promise<BookResponseDto> {
        // Валидация данных
        if (!dto.title || dto.title.trim().length === 0) {
            throw new Error('Book title is required');
        }
        
        if (dto.title.length > 255) {
            throw new Error('Book title is too long (max 255 characters)');
        }
        
        if (!dto.authorId || dto.authorId <= 0) {
            throw new Error('Valid author ID is required');
        }

        const author = await this.userService.getOne(dto.authorId);
        if (!author) {
            throw new Error('Author not found');
        }
        
        const book = await this.repository.create(dto.title.trim(), dto.authorId);
        const bookWithAuthor = await this.repository.findById(book.id);


        return toBookResponse(bookWithAuthor!);        
    }

    // Обновление книги
    async update(id: number, dto: UpdateBookDto): Promise<BookResponseDto | null> {
        if (!await this.repository.exists(id)) {
            return null;
        }
        
        const currentBook = await this.repository.findById(id);
        if (!currentBook) return null;
        
        const newTitle = dto.title?.trim() || currentBook.title;
        
        const updated = await this.repository.update(id, newTitle);
        if (!updated) return null;
        
        const bookWithAuthor = await this.repository.findById(id);
        return toBookResponse(bookWithAuthor!);
    }

    // Удаление книги
    async delete(id: number): Promise<boolean> {
        if (!await this.repository.exists(id)) {
            return false;
        }
        
        await this.repository.delete(id);
        return true;
    }

    // Проверка прав доступа (может ли пользователь редактировать книгу)
    async canUserModify(bookId: number, userId: number): Promise<boolean> {
        return this.repository.isAuthorOfBook(bookId, userId);
    }
}