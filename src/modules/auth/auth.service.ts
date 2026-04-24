import { UserService } from '../users/user.service';
import { hashPassword, comparePassword } from '../../utils/hash.helper';
import { generateToken } from '../../utils/jwt.helper';

export class AuthService {
    private userService = new UserService();

    async register(email: string, password: string) {
        // Проверка существования пользователя
        const existing = await this.userService.findByEmail(email);
        if (existing) {
            throw new Error('User already exists');
        }

        // Хеширование пароля
        const hashedPassword = await hashPassword(password);

        // Создание пользователя
        const user = await this.userService.createUser(email, hashedPassword);

        // Генерация токена
        const token = generateToken({ userId: user.id, email: user.email });

        return { user, token };
    }

    async login(email: string, password: string) {
        // Поиск пользователя
        const user = await this.userService.findByEmailAuth(email);
        if (!user) {
            throw new Error('Invalid credentials');
        }

        // Проверка пароля
        const isValid = await comparePassword(password, user.password);
        if (!isValid) {
            throw new Error('Invalid credentials');
        }

        // Генерация нового токена
        const token = generateToken({ userId: user.id, email: user.email });
        return { user: { id: user.id, email: user.email }, token };
    }
}