import bcrypt from 'bcryptjs';
import { sequelize } from '../_helpers/db';
import { Role } from '../_helpers/role';
import User, { UserAttributes } from './user.model';  // Import User model directly

export const userService = {
  getAll,
  getById,
  create,
  update,
  delete: _delete,
};

async function getAll(): Promise<UserAttributes[]> {
  return await User.findAll();  // Use User directly, not db.User
}

async function getById(id: number): Promise<UserAttributes> {
  return await getUser(id);
}

async function create(params: any): Promise<UserAttributes> {
  const existingUser = await User.findOne({ where: { email: params.email } });
  if (existingUser) throw new Error(`Email "${params.email}" is already registered`);

  const hashedPassword = await bcrypt.hash(params.password, 10);

  const user = await User.create({
    title: params.title || '',
    firstName: params.firstName,
    lastName: params.lastName,
    email: params.email,
    password: hashedPassword,
    role: params.role || Role.User,
  });

  return user;
}

async function update(id: number, params: any): Promise<UserAttributes> {
  const user = await getUser(id);
  if (params.password) {
    params.password = await bcrypt.hash(params.password, 10);
  }
  delete params.confirmPassword;
  await user.update(params);
  return user;
}

async function _delete(id: number): Promise<void> {
  const user = await getUser(id);
  await user.destroy();
}

async function getUser(id: number): Promise<User> {
  const user = await User.findByPk(id);  // Use User directly
  if (!user) throw new Error('User not found');
  return user;
}