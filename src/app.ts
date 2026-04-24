import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import userRoutes from './modules/users/user.routes';
import bookRoutes from './modules/books/book.routes';
import authRoutes from './modules/auth/auth.routes';


dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());



// Routes
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/books', bookRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

export default app;