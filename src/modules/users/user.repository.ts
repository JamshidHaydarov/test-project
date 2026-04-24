import { db } from '../../database/client';
import { IUser } from './types/user.type';
import { IUserWithPassword } from './types/user.type.password';

export class UserRepository {
    async findAll(): Promise<IUser[]> {
        const result = await db.query('SELECT id, email FROM users');
        return result.rows;
    }

    async findById(id: number): Promise<IUser | null> {
        const result = await db.query('SELECT id, email FROM users WHERE id = $1', [id]);
        return result.rows[0] || null;
    }

    async findByEmail(email: string): Promise<IUser | null> {
        const result = await db.query('SELECT id, email FROM users WHERE email = $1', [email]);
        return result.rows[0] || null;
    }
    
    async findByEmailAuth(email: string): Promise<IUserWithPassword | null> {
        const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        return result.rows[0] || null;
    }

    async create(email: string, passwordHash: string): Promise<IUser> {
        const result = await db.query(
            'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id, email',
            [email, passwordHash]
        );
        return result.rows[0];
    }

    async update(id: number, email: string): Promise<IUser | null> {
        const result = await db.query(
            'UPDATE users SET email = $1 WHERE id = $2 RETURNING id, email',
            [email, id]
        );
        return result.rows[0] || null;
    }

    async delete(id: number): Promise<void> {
        await db.query('DELETE FROM users WHERE id = $1', [id]);
    }


}