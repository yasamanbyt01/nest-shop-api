import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';

import type { Request as ExpressRequest } from 'express';

import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { JwtAuthGuard } from '../auth/guards/jwt/jwt.guard';
import { UserRole } from '../users/enums/user-role.enum';

interface AuthenticatedRequest extends ExpressRequest {
  user: {
    userId: number;
    email: string;
    role: UserRole;
  };
}

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  createReview(
    @Body() createReviewDto: CreateReviewDto,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.reviewsService.createReview(createReviewDto, req.user.userId);
  }

  @Get()
  getReviews() {
    return this.reviewsService.getReviews();
  }

  @Get(':id')
  getReviewById(@Param('id') id: string) {
    return this.reviewsService.getReviewById(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  updateReview(
    @Param('id') id: string,
    @Body() updateReviewDto: UpdateReviewDto,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.reviewsService.updateReview(
      id,
      updateReviewDto,
      req.user.userId,
      req.user.role,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  deleteReview(@Param('id') id: string, @Request() req: AuthenticatedRequest) {
    return this.reviewsService.deleteReview(id, req.user.userId, req.user.role);
  }
}
