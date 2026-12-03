import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../lib/jwt';
import { User } from '../models/User';

export interface AuthRequest extends Request {
  user?: { id: string; role: string; name: string; username: string };
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.token;
    if (!token) return res.status(401).json({ error: 'Not authenticated' });

    const payload = verifyToken(token);
    const user = await User.findById(payload.userId).lean();
    if (!user) return res.status(401).json({ error: 'User not found' });

    req.user = { id: (user._id as any).toString(), role: user.role, name: user.name, username: user.username };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function requireRole(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
}
