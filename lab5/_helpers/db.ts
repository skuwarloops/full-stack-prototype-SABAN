import { Sequelize } from 'sequelize';
import config from '../config.json';

const env = process.env.NODE_ENV || 'development';
const dbConfig = (config as any)[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    dialect: dbConfig.dialect,
    logging: false
  }
);

// Add this initialize function
export const initialize = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established');
    await sequelize.sync();
    console.log('Database synced');
  } catch (error) {
    console.error('Unable to connect to database:', error);
    throw error;
  }
};

export { sequelize };