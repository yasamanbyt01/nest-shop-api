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
    const reviews = await this.reviewModel
      .find(productId !== undefined ? { productId } : {})
      .sort({ createdAt: -1 })
      .lean();

    if (reviews.length === 0) {
      return [];
    }

    const userIds = [...new Set(reviews.map((review) => review.userId))];

    const users = await this.userRepository.find({
      where: {
        id: In(userIds),
      },
      select: {
        id: true,
        name: true,
      },
    });

    const userMap = new Map(users.map((user) => [user.id, user.name]));

    return reviews.map((review) => ({
      ...review,
      userName: userMap.get(review.userId) ?? 'Unknown user',
    }));
  }

  async getReviewById(id: string) {
    const review = await this.reviewModel.findById(id).lean();

    if (!review) {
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
