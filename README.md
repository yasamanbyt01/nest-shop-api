# Nest Shop API

A RESTful e-commerce backend built with **NestJS and TypeScript**, providing authentication, product management, order processing, and other essential e-commerce services.

The API is designed to work with a separate frontend application and uses multiple data storage technologies to support different application requirements.

## Features

### Authentication & Authorization

- User registration and authentication.
- JWT-based authentication.
- Password hashing with bcrypt.
- Role-based authorization.
- Protected routes using guards.
- User-specific resource access.

### E-commerce Management

- Product management.
- Category management.
- User management.
- Review management.
- Order creation and management.
- Order cancellation.
- Order ownership and administrative access control.

### Additional Features

- Request validation using DTOs.
- Global validation pipes.
- Exception handling.
- Middleware, guards, and interceptors.
- Redis integration.
- File uploads and static file serving.
- Swagger API documentation.

## Tech Stack

| Technology        | Purpose                   |
| ----------------- | ------------------------- |
| NestJS            | Backend framework         |
| TypeScript        | Programming language      |
| MySQL             | Relational database       |
| TypeORM           | ORM for MySQL             |
| MongoDB           | Document database         |
| Mongoose          | MongoDB object modeling   |
| Redis             | In-memory data store      |
| JWT               | Authentication            |
| Passport          | Authentication strategies |
| bcrypt            | Password hashing          |
| Swagger           | API documentation         |
| class-validator   | Request validation        |
| class-transformer | Data transformation       |

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (v20 or later recommended)
- npm
- MySQL
- MongoDB
- Redis

### Installation

Clone the repository:

```bash
git clone https://github.com/yasamanbyt01/nest-shop-api.git
```

Navigate to the project directory:

```bash
cd nest-shop-api
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env` file in the project root directory:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_DATABASE=your_database_name

MONGO_URI=your_mongodb_connection_string

REDIS_URL=redis://localhost:6379

JWT_SECRET=your_jwt_secret
```

Replace the placeholder values with your actual configuration.

Make sure MySQL, MongoDB, and Redis are running before starting the application.

**Important:** Do not commit your `.env` file or expose your credentials in the repository.

### Running the Application

Start the development server:

```bash
npm run start:dev
```

By default, the API will be available at:

`http://localhost:3000`

You can change the port using the `PORT` environment variable.

### API Documentation

The project uses Swagger to provide interactive API documentation.

Once the application is running, access the documentation at:

`http://localhost:3000/api`

## Available Scripts

| Command                | Description                          |
| ---------------------- | ------------------------------------ |
| `npm run start`        | Start the application                |
| `npm run start:dev`    | Start in development mode with watch |
| `npm run start:debug`  | Start in debug mode                  |
| `npm run build`        | Build the application                |
| `npm run start:prod`   | Run the production build             |
| `npm run lint`         | Run Oxlint                           |
| `npm run format`       | Format source and test files         |
| `npm run seed:reviews` | Seed review data                     |

## Project Architecture

The application follows NestJS's modular architecture, separating responsibilities into modules, controllers, services, and providers.

Main application modules include:

- Auth
- Users
- Products
- Categories
- Reviews
- Orders
- Redis

## Related Project

**[Vuexy Shop](https://github.com/yasamanbyt01/vuexy-shop)** – A React and TypeScript e-commerce frontend designed to communicate with this API.

---

Developed as a personal learning and portfolio project.
