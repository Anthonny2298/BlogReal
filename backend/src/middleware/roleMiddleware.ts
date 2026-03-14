import { Response, NextFunction } from 'express';

export const restrictTo = (...roles: string[]) => {
  return (req: any, res: Response, next: NextFunction) => {
    if (!roles.includes(req.user.rol)) {
      return res.status(403).json({
        message: 'No tienes permiso para realizar esta acción'
      });
    }
    next();
  };
};
