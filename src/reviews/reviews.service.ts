import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter, Types } from 'mongoose';

import { InjectRepository } from '@nestjs/typeorm';
import { In, Like, Repository } from 'typeorm';

import { Review, ReviewDocument } from './schemas/review.schema';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

import { UserRole } from '../users/enums/user-role.enum';
import { ReviewStatus } from './enums/review-status.enum';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/entities/user.entity';
import { GetAdminReviewsDto } from './dto/get-admin-reviews.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name)
    private readonly reviewModel: Model<ReviewDocument>,

    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createReview(createReviewDto: CreateReviewDto, userId: number) {
    const product = await this.productRepository.findOneBy({
      id: createReviewDto.productId,
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const user = await this.userRepository.findOneBy({
      id: userId,
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const review = new this.reviewModel({
      ...createReviewDto,
      userId,
    });

    return review.save();
  }

  async getReviews(productId?: number) {
    // Keep legacy reviews (created before moderation existed) publicly visible,
    // while hiding new pending and rejected submissions.
    const visibilityFilter = {
      $or: [{ status: ReviewStatus.APPROVED }, { status: { $exists: false } }],
    };

    const filter =
      productId !== undefined
        ? { ...visibilityFilter, productId }
        : visibilityFilter;

    const reviews = await this.reviewModel
      .find(filter)
      .sort({ createdAt: -1 })
      .lean();

    if (reviews.length === 0) {
      return [];
    }

    const userIds = [...new Set(reviews.map((review) => review.userId))];

    const users = await this.userRepository.find({
      where: { id: In(userIds) },
      select: { id: true, name: true },
    });

    const userMap = new Map(users.map((user) => [user.id, user.name]));

    return reviews.map((review) => ({
      ...review,
      status: review.status ?? ReviewStatus.APPROVED,
      userName: userMap.get(review.userId) ?? 'Unknown user',
    }));
  }

  async getAdminReviews(query: GetAdminReviewsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const search = query.search?.trim();

    const filter: QueryFilter<ReviewDocument> = {};

    if (query.status) {
      filter.status = query.status;
    }

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      const numericId = /^\d+$/.test(search) ? Number(search) : undefined;

      const [matchingUsers, matchingProducts] = await Promise.all([
        this.userRepository.find({
          where: { name: Like(`%${search}%`) },
          select: { id: true },
        }),
        this.productRepository.find({
          where: { name: Like(`%${search}%`) },
          select: { id: true },
        }),
      ]);

      const alternatives: Record<string, unknown>[] = [{ comment: regex }];

      // Search numeric user IDs and product IDs.
      if (numericId !== undefined) {
        alternatives.push({ userId: numericId }, { productId: numericId });
      }

      // Only search MongoDB _id when the input is a valid ObjectId.
      if (Types.ObjectId.isValid(search)) {
        alternatives.push({
          _id: new Types.ObjectId(search),
        });
      }

      if (matchingUsers.length) {
        alternatives.push({
          userId: { $in: matchingUsers.map((item) => item.id) },
        });
      }

      if (matchingProducts.length) {
        alternatives.push({
          productId: { $in: matchingProducts.map((item) => item.id) },
        });
      }

      filter.$or = alternatives;
    }

    const [documents, total, statsDocuments] = await Promise.all([
      this.reviewModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      this.reviewModel.countDocuments(filter),

      this.reviewModel.find({}, { rating: 1, status: 1, createdAt: 1 }).lean(),
    ]);

    const userIds = [...new Set(documents.map((review) => review.userId))];

    const productIds = [
      ...new Set(documents.map((review) => review.productId)),
    ];

    const [users, products] = await Promise.all([
      userIds.length
        ? this.userRepository.find({
            where: { id: In(userIds) },
            select: { id: true, name: true },
          })
        : Promise.resolve([]),

      productIds.length
        ? this.productRepository.find({
            where: { id: In(productIds) },
            select: { id: true, name: true },
          })
        : Promise.resolve([]),
    ]);

    const userMap = new Map(users.map((user) => [user.id, user.name]));

    const productMap = new Map(
      products.map((product) => [product.id, product.name]),
    );

    const data = documents.map((review) => ({
      id: String(review._id),

      productId: review.productId,

      productName:
        productMap.get(review.productId) ??
        `محصول حذف‌شده (#${review.productId})`,

      userId: review.userId,

      userName:
        userMap.get(review.userId) ?? `کاربر حذف‌شده (#${review.userId})`,

      rating: review.rating,
      comment: review.comment,
      status: review.status ?? ReviewStatus.APPROVED,
      createdAt: review.createdAt,
      updatedAt: review.updatedAt,
    }));

    const approved = statsDocuments.filter(
      (item) =>
        (item.status ?? ReviewStatus.APPROVED) === ReviewStatus.APPROVED,
    );

    const pending = statsDocuments.filter(
      (item) => (item.status ?? ReviewStatus.APPROVED) === ReviewStatus.PENDING,
    ).length;

    const rejected = statsDocuments.filter(
      (item) =>
        (item.status ?? ReviewStatus.APPROVED) === ReviewStatus.REJECTED,
    ).length;

    const starCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    let positiveCount = 0;

    for (const item of approved) {
      const rating = Math.round(Number(item.rating));

      if (rating >= 1 && rating <= 5) {
        starCounts[rating as 1 | 2 | 3 | 4 | 5] += 1;
      }

      if (Number(item.rating) >= 4) {
        positiveCount += 1;
      }
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weeklyActivity = Array.from({ length: 7 }, (_, index) => {
      const day = new Date(today);
      day.setDate(today.getDate() - (6 - index));

      const count = statsDocuments.filter((item) => {
        if (!item.createdAt) return false;

        const created = new Date(item.createdAt);

        return (
          created.getFullYear() === day.getFullYear() &&
          created.getMonth() === day.getMonth() &&
          created.getDate() === day.getDate()
        );
      }).length;

      return {
        label: new Intl.DateTimeFormat('fa-IR', {
          weekday: 'short',
        }).format(day),
        count,
      };
    });

    const approvedCount = approved.length;

    return {
      data,

      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },

      summary: {
        total: statsDocuments.length,
        approved: approvedCount,
        pending,
        rejected,

        average: approvedCount
          ? approved.reduce((sum, item) => sum + Number(item.rating || 0), 0) /
            approvedCount
          : 0,

        starCounts,

        newThisWeek: weeklyActivity.reduce((sum, day) => sum + day.count, 0),

        positivePercent: approvedCount
          ? (positiveCount / approvedCount) * 100
          : 0,

        weeklyActivity,
      },
    };
  }

  async getReviewById(id: string) {
    const review = await this.reviewModel.findById(id).lean();

    if (!review || (review.status && review.status !== ReviewStatus.APPROVED)) {
      throw new NotFoundException('Review not found');
    }

    const user = await this.userRepository.findOne({
      where: {
        id: review.userId,
      },
      select: {
        id: true,
        name: true,
      },
    });

    return {
      ...review,
      status: review.status ?? ReviewStatus.APPROVED,
      userName: user?.name ?? 'Unknown user',
    };
  }

  async updateReview(
    id: string,
    updateReviewDto: UpdateReviewDto,
    userId: number,
    role: UserRole,
  ) {
    const review = await this.reviewModel.findById(id);

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    const isOwner = review.userId === userId;
    const isAdmin = role === UserRole.ADMIN;

    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('You can only update your own reviews');
    }

    Object.assign(review, updateReviewDto);

    // A customer edit changes the content and must be reviewed again.
    if (!isAdmin) {
      review.status = ReviewStatus.PENDING;
    }

    return review.save();
  }

  async updateReviewStatus(id: string, status: ReviewStatus) {
    const review = await this.reviewModel.findById(id);

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    review.status = status;

    return review.save();
  }

  async deleteReview(id: string, userId: number, role: UserRole) {
    const review = await this.reviewModel.findById(id);

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    const isOwner = review.userId === userId;
    const isAdmin = role === UserRole.ADMIN;

    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    await review.deleteOne();

    return { message: 'Review deleted successfully' };
  }
}
