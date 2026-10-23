import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from '../users/entities/user.entity';
import { Product } from '../products/entities/product.entity';
import { Favorite } from './entities/favorite.entity';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite)
    private readonly favoriteRepository: Repository<Favorite>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async getMyFavorites(userId: number) {
    const favorites = await this.favoriteRepository.find({
      where: { user: { id: userId } },
      relations: { product: { category: true } },
      order: { createdAt: 'DESC' },
    });

    return favorites.map((favorite) => this.toProductResponse(favorite.product));
  }

  async addFavorite(userId: number, productId: number) {
    const product = await this.productRepository.findOne({
      where: { id: productId },
      relations: { category: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Treat repeated clicks as idempotent instead of creating duplicates.
    const existing = await this.favoriteRepository.findOne({
      where: {
        user: { id: userId },
        product: { id: productId },
      },
    });

    if (!existing) {
      await this.favoriteRepository.save(
        this.favoriteRepository.create({
          user: { id: userId } as User,
          product: { id: productId } as Product,
        }),
      );
    }

    return this.toProductResponse(product);
  }

  async removeFavorite(userId: number, productId: number) {
    const favorite = await this.favoriteRepository.findOne({
      where: {
        user: { id: userId },
        product: { id: productId },
      },
    });

    if (favorite) {
      await this.favoriteRepository.remove(favorite);
    }

    return { message: 'Favorite removed successfully' };
  }

  private toProductResponse(product: Product) {
    return {
      id: product.id,
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      rating: product.rating,
      stockCount: product.stockCount,
      inStock: product.stockCount > 0,
      images: product.images ?? [],
      category: product.category
        ? {
            id: product.category.id,
            name: product.category.name,
            slug: product.category.slug,
          }
        : null,
    };
  }
}
