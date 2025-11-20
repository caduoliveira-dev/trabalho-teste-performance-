import { DataSource } from 'typeorm';

export const MysqlDataSource = new DataSource({
  name: 'default',
  type: 'mysql',
  database: process.env.DB_DATABASE,
  url: process.env.DB_CONNECTION_STRING,
  entities: ['src/endpoints/**/*.entity.ts', 'src/endpoints/**/*.entity.js'],
  logging: false,
  synchronize: true,
  extra: {
    connectionLimit: 30, // 30 por instância x 3 = 90 total (abaixo do limite do MySQL)
    waitForConnections: true,
    queueLimit: 0
  }
});
