import { UserRepository } from './user.repository';
import { IUser } from './types/user.type';

export class UserService {
    private repository = new UserRepository();

    async getAll(): Promise<IUser[]> {
        return this.repository.findAll();
    }

    async getOne(id: number): Promise<IUser | null> {
        return this.repository.findById(id);
    }

    async update(id: number, email: string): Promise<IUser | null> {
        return this.repository.update(id, email);
    }

    async delete(id: number): Promise<void> {
        await this.repository.delete(id);
    }

    // Методы для auth модуля
    async findByEmail(email: string) {
        return this.repository.findByEmail(email);
    }

    async findByEmailAuth(email: string) {
        return this.repository.findByEmailAuth(email);
    }

    async createUser(email: string, passwordHash: string) {
        return this.repository.create(email, passwordHash);
    }

}