import 'dotenv/config';

import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { getRepositoryToken } from '@nestjs/typeorm';

import { Repository } from 'typeorm';
import { Model } from 'mongoose';

import { AppModule } from '../app.module';

import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';

import { Review, ReviewDocument } from '../reviews/schemas/review.schema';
import { ReviewStatus } from '../reviews/enums/review-status.enum';

interface SeedUser {
  name: string;
  email: string;
  password: string;
}

interface SeedReview {
  userEmail: string;
  productId: number;
  rating: number;
  comment: string;
}

const users: SeedUser[] = [
  {
    name: 'علی رضایی',
    email: 'ali.rezaei@example.com',
    password: 'Ali@12345',
  },
  {
    name: 'مریم احمدی',
    email: 'maryam.ahmadi@example.com',
    password: 'Maryam@12345',
  },
  {
    name: 'حسین کریمی',
    email: 'hossein.karimi@example.com',
    password: 'Hossein@12345',
  },
  {
    name: 'نگار شریفی',
    email: 'negar.sharifi@example.com',
    password: 'Negar@12345',
  },
  {
    name: 'سارا نادری',
    email: 'sara.naderi@example.com',
    password: 'Sara@12345',
  },
  {
    name: 'پریسا موسوی',
    email: 'parisa.mousavi@example.com',
    password: 'Parisa@12345',
  },
  {
    name: 'امیرحسین قربانی',
    email: 'amirhossein.ghorbani@example.com',
    password: 'Amir@12345',
  },
  {
    name: 'فاطمه رحیمی',
    email: 'fatemeh.rahimi@example.com',
    password: 'Fatemeh@12345',
  },
  {
    name: 'محمد پارسا',
    email: 'mohammad.parsa@example.com',
    password: 'Mohammad@12345',
  },
  {
    name: 'نیما اکبری',
    email: 'nima.akbari@example.com',
    password: 'Nima@12345',
  },
  {
    name: 'الهام قاسمی',
    email: 'elham.ghasemi@example.com',
    password: 'Elham@12345',
  },
  {
    name: 'مهدی شریعتی',
    email: 'mehdi.shariati@example.com',
    password: 'Mehdi@12345',
  },
  {
    name: 'زهرا کاظمی',
    email: 'zahra.kazemi@example.com',
    password: 'Zahra@12345',
  },
  {
    name: 'پویا زمانی',
    email: 'pouya.zamani@example.com',
    password: 'Pouya@12345',
  },
  {
    name: 'آرزو صادقی',
    email: 'arezo.sadeghi@example.com',
    password: 'Arezo@12345',
  },
  {
    name: 'کیان فرهادی',
    email: 'kian.farhadi@example.com',
    password: 'Kian@12345',
  },
  {
    name: 'رها سلطانی',
    email: 'raha.soltani@example.com',
    password: 'Raha@12345',
  },
  {
    name: 'سینا بهرامی',
    email: 'sina.behrami@example.com',
    password: 'Sina@12345',
  },
  {
    name: 'نرگس توکلی',
    email: 'narges.tavakoli@example.com',
    password: 'Narges@12345',
  },
  {
    name: 'میلاد رستمی',
    email: 'milad.rostami@example.com',
    password: 'Milad@12345',
  },
  {
    name: 'آیدا مرادی',
    email: 'aida.moradi@example.com',
    password: 'Aida@12345',
  },
  {
    name: 'بهنام جعفری',
    email: 'behnam.jafari@example.com',
    password: 'Behnam@12345',
  },
];

const reviews: SeedReview[] = [
  {
    userEmail: 'ali.rezaei@example.com',
    productId: 1,
    rating: 5,
    comment: 'کیفیت ساخت خیلی بالاست و دقیقاً مطابق توضیحات بود.',
  },
  {
    userEmail: 'maryam.ahmadi@example.com',
    productId: 1,
    rating: 4,
    comment: 'راضی‌کننده‌ست، فقط بسته‌بندی می‌تونست بهتر باشه.',
  },
  {
    userEmail: 'hossein.karimi@example.com',
    productId: 2,
    rating: 5,
    comment: 'ارسال سریع و کیفیت عالی. حتماً دوباره خرید می‌کنم.',
  },
  {
    userEmail: 'negar.sharifi@example.com',
    productId: 2,
    rating: 3,
    comment: 'بد نیست ولی نسبت به قیمت انتظار بیشتری داشتم.',
  },
  {
    userEmail: 'sara.naderi@example.com',
    productId: 4,
    rating: 5,
    comment: 'طراحی خیلی شیکه و کیفیتش فراتر از انتظارمه.',
  },
  {
    userEmail: 'parisa.mousavi@example.com',
    productId: 4,
    rating: 4,
    comment: 'کاملاً راضی هستم، فقط رنگش کمی تیره‌تر از عکس بود.',
  },
  {
    userEmail: 'amirhossein.ghorbani@example.com',
    productId: 5,
    rating: 5,
    comment: 'برای استفاده روزمره عالیه، سبک و باکیفیته.',
  },
  {
    userEmail: 'fatemeh.rahimi@example.com',
    productId: 6,
    rating: 4,
    comment: 'کیفیت خوبه و ارزش خرید داره.',
  },
  {
    userEmail: 'mohammad.parsa@example.com',
    productId: 6,
    rating: 3,
    comment: 'معمولیه، نه خیلی خاص نه بد.',
  },
  {
    userEmail: 'nima.akbari@example.com',
    productId: 7,
    rating: 5,
    comment: 'دقیقاً همونی بود که دنبالش بودم 👌',
  },
  {
    userEmail: 'elham.ghasemi@example.com',
    productId: 8,
    rating: 4,
    comment: 'ظاهر قشنگی داره و کیفیتش قابل قبوله.',
  },
  {
    userEmail: 'mehdi.shariati@example.com',
    productId: 8,
    rating: 2,
    comment: 'به نظرم قیمتش کمی بالاست.',
  },
  {
    userEmail: 'zahra.kazemi@example.com',
    productId: 9,
    rating: 5,
    comment: 'خیلی کاربردیه و جنس خوبی داره.',
  },
  {
    userEmail: 'pouya.zamani@example.com',
    productId: 10,
    rating: 4,
    comment: 'عملکردش خوبه و مشکلی نداشتم.',
  },
  {
    userEmail: 'arezo.sadeghi@example.com',
    productId: 10,
    rating: 5,
    comment: 'کاملاً مطابق توضیحات، پیشنهاد می‌کنم.',
  },
  {
    userEmail: 'kian.farhadi@example.com',
    productId: 11,
    rating: 3,
    comment: 'بد نیست ولی می‌تونست بهتر باشه.',
  },
  {
    userEmail: 'raha.soltani@example.com',
    productId: 12,
    rating: 5,
    comment: 'خیلی خوش‌دسته و استفاده ازش لذت‌بخشه.',
  },
  {
    userEmail: 'sina.behrami@example.com',
    productId: 13,
    rating: 4,
    comment: 'کیفیتش خوبه و ارزش خرید داره.',
  },
  {
    userEmail: 'narges.tavakoli@example.com',
    productId: 14,
    rating: 5,
    comment: 'خیلی شیک و کاربردی، کاملاً راضیم.',
  },
  {
    userEmail: 'milad.rostami@example.com',
    productId: 14,
    rating: 4,
    comment: 'کیفیت خوبه، ارسال هم سریع بود.',
  },
  {
    userEmail: 'aida.moradi@example.com',
    productId: 15,
    rating: 5,
    comment: 'از خریدم خیلی راضی‌ام ❤️',
  },
  {
    userEmail: 'behnam.jafari@example.com',
    productId: 16,
    rating: 4,
    comment: 'کیفیت قابل قبوله و طراحی خوبی داره.',
  },
];

async function seedReviews() {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const usersService = app.get(UsersService);

    const userRepository = app.get<Repository<User>>(getRepositoryToken(User));

    const reviewModel = app.get<Model<ReviewDocument>>(
      getModelToken(Review.name),
    );

    console.log('🌱 Starting review seed...');

    const userMap = new Map<string, number>();

    // =========================
    // Seed users
    // =========================

    for (const userData of users) {
      let user = await userRepository.findOne({
        where: {
          email: userData.email,
        },
      });

      if (user) {
        console.log(`↩️ User already exists: ${userData.name}`);
      } else {
        user = await usersService.createUser(userData);

        console.log(`✅ Created user: ${userData.name}`);
      }

      userMap.set(user.email, user.id);
    }

    // =========================
    // Seed reviews
    // =========================

    for (const reviewData of reviews) {
      const userId = userMap.get(reviewData.userEmail);

      if (!userId) {
        throw new Error(`User "${reviewData.userEmail}" was not found.`);
      }

      const existingReview = await reviewModel.findOne({
        productId: reviewData.productId,
        userId,
        comment: reviewData.comment,
        status: ReviewStatus.APPROVED,
      });

      if (existingReview) {
        console.log(
          `↩️ Review already exists: ${reviewData.userEmail} → Product ${reviewData.productId}`,
        );

        continue;
      }

      await reviewModel.create({
        productId: reviewData.productId,
        userId,
        rating: reviewData.rating,
        comment: reviewData.comment,
        status: ReviewStatus.APPROVED,
      });

      console.log(
        `✅ Created review: ${reviewData.userEmail} → Product ${reviewData.productId}`,
      );
    }

    console.log('');
    console.log('🎉 Review seed completed successfully!');
  } catch (error) {
    console.error('');
    console.error('❌ Review seed failed.');
    console.error(error);

    process.exitCode = 1;
  } finally {
    await app.close();
  }
}

void seedReviews();
