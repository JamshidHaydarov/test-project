import jwt from 'jsonwebtoken';


const SECRET = process.env.JWT_SECRET;
if (!SECRET) {
    console.error('❌ JWT_SECRET is not defined in .env file');
    process.exit(1);
}

export interface TokenPayload {
    userId: number;
    email: string;
}

export const generateToken = (payload: TokenPayload): string => {
    return jwt.sign(payload, SECRET, { expiresIn: '1d' });
};


export const verifyToken = (token: string): TokenPayload | null => {
    try {
        const payload = jwt.verify(token, SECRET);
        if (typeof payload === 'object' && payload !== null && 'userId' in payload && 'email' in payload) {
            return payload as TokenPayload;
        }
        return null;
    } catch (error) {
        return null;
    }
};