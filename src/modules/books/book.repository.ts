import { db } from '../../database/client';
import { IBook } from './types/book.type';
import { IBookWithAuthor } from './types/book.type.author';

export class BookRepository {
    
    // Получение всех книг с пагинацией
    async findAllPaginated(limit: number, offset: number): Promise<IBookWithAuthor[]> {
        const query = `
            SELECT b.*, u.email as author_email 
            FROM books b 
            JOIN users u ON b.author_id = u.id 
            ORDER BY b.id 
            LIMIT $1 OFFSET $2
        `;
        const result = await db.query(query, [limit, offset]);
        return result.rows;
    }

    // Получение книг по id автора
    async findByAuthorId(authorId: number): Promise<IBook[]> {
        const query = `
            SELECT * FROM books 
            WHERE author_id = $1 
            ORDER BY created_at DESC
        `;
        const result = await db.query(query, [authorId]);
        return result.rows;
    }

    // Получение одной книги по id
    async findById(id: number): Promise<IBookWithAuthor | null> {
        const query = `
            SELECT b.*, u.email as author_email 
            FROM books b 
            JOIN users u ON b.author_id = u.id 
            WHERE b.id = $1
        `;
        const result = await db.query(query, [id]);
        return result.rows[0] || null;
    }

    // Создание книги
    async create(title: string, authorId: number): Promise<IBook> {
        const query = `
            INSERT INTO books (title, author_id) 
            VALUES ($1, $2) 
            RETURNING *
        `;
        const result = await db.query(query, [title, authorId]);
        return result.rows[0];
    }

    // Обновление книги
    async update(id: number, title: string): Promise<IBook | null> {
        const query = `
            UPDATE books 
            SET title = $1 
            WHERE id = $2 
            RETURNING *
        `;
        const result = await db.query(query, [title, id]);
        return result.rows[0] || null;
    }

    // Удаление книги
    async delete(id: number): Promise<void> {
        const query = 'DELETE FROM books WHERE id = $1';
        await db.query(query, [id]);
    }

    // Проверка существования книги
    async exists(id: number): Promise<boolean> {
        const result = await db.query('SELECT id FROM books WHERE id = $1', [id]);
        return result.rows.length > 0;
    }

    // Проверка, принадлежит ли книга автору
    async isAuthorOfBook(bookId: number, authorId: number): Promise<boolean> {
        const result = await db.query(
            'SELECT id FROM books WHERE id = $1 AND author_id = $2',
            [bookId, authorId]
        );
        return result.rows.length > 0;
    }

    // Получение общего количества книг (для пагинации)
    async getTotalCount(): Promise<number> {
        const result = await db.query('SELECT COUNT(*) as total FROM books');
        return parseInt(result.rows[0].total);
    }
}