import { Request, Response, NextFunction } from 'express';
import { Router } from 'express';
import Joi from 'joi';
import { Role } from '../_helpers/role';
import { validateRequest } from '../_middleware/validateRequest';
import { userService } from './user.service';

const router = Router();

// Define validation schemas at the top
const createUserSchema = Joi.object({
  title: Joi.string().valid('Mr', 'Mrs', 'Ms', 'Dr').allow('').optional(),
  firstName: Joi.string().required(),
  lastName: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  confirmPassword: Joi.string().min(6).optional(),
  role: Joi.string().valid(Role.Admin, Role.User).default(Role.User)
});

const updateUserSchema = Joi.object({
  title: Joi.string().valid('Mr', 'Mrs', 'Ms', 'Dr').allow('').optional(),
  firstName: Joi.string().optional(),
  lastName: Joi.string().optional(),
  email: Joi.string().email().optional(),
  password: Joi.string().min(6).optional(),
  confirmPassword: Joi.string().min(6).optional(),
  role: Joi.string().valid(Role.Admin, Role.User).optional()
});

// Routes - validateRequest should only receive the schema
router.get('/', getAll);
router.get('/:id', getById);
router.post('/', validateRequest(createUserSchema), create);
router.put('/:id', validateRequest(updateUserSchema), update);
router.delete('/:id', _delete);

export default router;

async function getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const users = await userService.getAll();
    res.json(users);
  } catch (error) {
    next(error);
  }
}

async function getById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await userService.getById(Number(req.params.id));
    res.json(user);
  } catch (error) {
    next(error);
  }
}

async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await userService.create(req.body);
    res.json({ message: 'User created' });
  } catch (error) {
    next(error);
  }
}

async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await userService.update(Number(req.params.id), req.body);
    res.json({ message: 'User updated' });
  } catch (error) {
    next(error);
  }
}

async function _delete(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await userService.delete(Number(req.params.id));
    res.json({ message: 'User deleted' });
  } catch (error) {
    next(error);
  }
}