# FoodShare – Food Donation Application

FoodShare is a mobile application designed to reduce food waste by connecting food donors with people who need food. It provides a platform where donors can share surplus food and recipients can discover and request available donations.

## Project Overview

FoodShare provides separate experiences for two main user roles:

- **Donor:** Share surplus food, manage donations, and respond to recipient requests.
- **Recipient:** Browse available food donations and request food.

## Technology Stack

### Frontend
- React Native
- Expo
- TypeScript
- Expo Router
- NativeWind

### Backend
- Node.js
- Express.js
- JavaScript
- Prisma ORM
- PostgreSQL

### Storage and Authentication
- Supabase Storage
- JWT Authentication
- bcrypt

## Main Features

### Authentication
- User registration and login
- Donor and recipient roles
- Secure password hashing
- JWT-based authentication
- Secure session persistence

### Donor
- Create food donations
- Upload multiple food images
- Add food quantity and category
- Set preparation and expiry dates
- Manage published donations
- View recipient requests
- Accept or reject requests

### Recipient
- Browse available donations
- Explore food categories
- View donation information
- Request available food

### Backend
- REST API architecture
- Role-based authorization
- PostgreSQL database
- Image upload and deletion
- Automatic donation expiry management

## Project Structure

```text
Food_Dontion_APK/
│
├── frontend/
│   ├── assets/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── services/
│   │   ├── constants/
│   │   └── hooks/
│   ├── app.json
│   └── package.json
│
├── backend/
│   ├── prisma/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   └── jobs/
│   └── package.json
│
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js
- npm
- PostgreSQL database
- Supabase project
- Expo Go for mobile testing

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Food_Dontion_APK
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Configure your backend environment variables in `.env` using the required database, Supabase, and JWT credentials.

Run database migrations and start the backend:

```bash
npx prisma migrate deploy
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Configure the backend API URL in `src/services/api.ts` and start Expo:

```bash
npx expo start
```

## Project Purpose

FoodShare aims to reduce food wastage and improve access to surplus food through a technology-based donation platform.

It connects people who have extra food with people who need it, helping create a more responsible and supportive community.

---

**Project:** FoodShare  
**Platform:** Android  
**Architecture:** React Native + Node.js REST API  
**Database:** PostgreSQL  
**Storage:** Supabase Storage