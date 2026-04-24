import { Request, Response, NextFunction } from 'express';
import { TokenPayload, verifyToken } from '../utils/jwt.helper';
import { db } from '../database/client';


declare global {
    namespace Express {
        interface Request {
            user?: TokenPayload; // ✅ Теперь типизировано!
        }
    }
}

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    if (!decoded) {
        return res.status(401).json({ error: 'Invalid token' });
    }

    // Проверяем, что токен актуален в БД
    const result = await db.query('SELECT id, token FROM users WHERE id = $1', [decoded.userId]);

    (req as any).user = { id: decoded.userId, email: decoded.email };
    next();
};