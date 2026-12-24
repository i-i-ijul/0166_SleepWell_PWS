const { Sequelize } = require('sequelize');
const pg = require('pg');
require('dotenv').config();

const poolConfig = {
  max: 5,
  min: 0,
  acquire: 30000,
  idle: 10000
};

let sequelize;

if (process.env.POSTGRES_URL) {
  const url = new URL(process.env.POSTGRES_URL);
  url.searchParams.delete('sslmode');

  sequelize = new Sequelize(url.toString(), {
    dialect: 'postgres',
    dialectModule: pg,
    logging: false,
    pool: poolConfig,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    }
  });
} else {
  sequelize = new Sequelize(
    process.env.DB_DATABASE,
    process.env.DB_USER,
    process.env.DB_PASS,
    {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      dialect: 'postgres',
      dialectModule: pg,
      logging: false,
      pool: poolConfig
    }
  );
}

module.exports = sequelize;