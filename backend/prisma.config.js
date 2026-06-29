require('dotenv').config(); 

module.exports = {
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // This tells Prisma CLI to look directly at your local environment 
    url: process.env.DATABASE_URL 
  }
};
