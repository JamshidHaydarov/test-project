import { Request, Response } from 'express';
import { UserService } from './user.service';

const userService = new UserService();

export class UserController {
    /**
 * @openapi
 * /users:
 *   get:
 *     summary: Получить список всех пользователей
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Успешный ответ
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 *       401:
 *         description: Не авторизован
 */
    async getAll(req: Request, res: Response) {
        const users = await userService.getAll();
        res.json(users);
    }


    /**
 * @openapi
 * /users/{id}:
 *   get:
 *     summary: Получить пользователя по ID
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID пользователя
 *     responses:
 *       200:
 *         description: Данные пользователя
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       404:
 *         description: Пользователь не найден
 */
    async getOne(req: Request, res: Response) {
        const id = parseInt(req.params.id as string);
        
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID' });
        }

        const user = await userService.getOne(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(user);
    }

    async update(req: Request, res: Response) {
        const id = parseInt(req.params.id as string);

        const { email } = req.body;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID' });
        }
        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }

        const user = await userService.update(id, email);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(user);
    }

    async delete(req: Request, res: Response) {
        const id = parseInt(req.params.id as string);
        
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID' });
        }

        await userService.delete(id);
        res.status(204).send();
    }
}