import { Router } from 'express';
import { BookController } from './book.controller';
import { authMiddleware } from '../../middleware/auth.middleware';

const router = Router();
const controller = new BookController();

// Все роуты защищены middleware аутентификации
router.use(authMiddleware);

// GET /books?page=1&limit=10 - пагинация
router.get('/', controller.getPaginated);

// GET /books/author/:authorId - книги по id автора (должен быть перед /:id)
router.get('/author/:authorId', controller.getByAuthor);

// GET /books/:id - одна книга
router.get('/:id', controller.getOne);

// POST /books - создание
router.post('/', controller.create);

// PUT /books/:id - обновление
router.put('/:id', controller.update);

// DELETE /books/:id - удаление
router.delete('/:id', controller.delete);

export default router;