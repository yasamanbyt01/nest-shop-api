import {
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';

import { JwtAuthGuard } from '../auth/guards/jwt/jwt.guard';
import { UserRole } from '../users/enums/user-role.enum';
import { FavoritesService } from './favorites.service';

type AuthenticatedRequest = Request & {
  user: {
    userId: number;
    email: string;
    role: UserRole;
  };
};

@ApiTags('Favorites')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  getMyFavorites(@Req() request: AuthenticatedRequest) {
    return this.favoritesService.getMyFavorites(request.user.userId);
  }

  @Post(':productId')
  addFavorite(
    @Req() request: AuthenticatedRequest,
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    return this.favoritesService.addFavorite(
      request.user.userId,
      productId,
    );
  }

  @Delete(':productId')
  removeFavorite(
    @Req() request: AuthenticatedRequest,
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    return this.favoritesService.removeFavorite(
      request.user.userId,
      productId,
    );
  }
}
