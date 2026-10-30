import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { Review, ReviewDocument } from './schemas/review.schema';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

import { UserRole } from '../users/enums/user-role.enum';
import { ReviewStatus } from './enums/review-status.enum';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/entities/user.entity';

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

  async getAdminReviews() {
    const reviews = await this.reviewModel
      .find()
      .sort({ createdAt: -1 })
      .lean();
    if (reviews.length === 0) return [];

    const userIds = [...new Set(reviews.map((review) => review.userId))];
    const productIds = [...new Set(reviews.map((review) => review.productId))];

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

    return reviews.map((review) => ({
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
