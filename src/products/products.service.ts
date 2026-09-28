import { InjectRepository } from '@nestjs/typeorm';
import {
  Between,
  FindOptionsWhere,
  LessThanOrEqual,
  Like,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { Product } from './entities/product.entity';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Category } from '../categories/entities/category.entity';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,

    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,

    private readonly redisService: RedisService,
  ) {}

  async getProducts(
    search?: string,
    categoryId?: number,
    minPrice?: number,
    maxPrice?: number,
  ) {
    if (
      search ||
      categoryId !== undefined ||
      minPrice !== undefined ||
      maxPrice !== undefined
    ) {
      const where: FindOptionsWhere<Product> = {};

      if (search) {
        where.name = Like(`%${search}%`);
      }

      if (categoryId !== undefined) {
        where.category = {
          id: categoryId,
        };
      }

      if (minPrice !== undefined && maxPrice !== undefined) {
        where.price = Between(minPrice, maxPrice);
      } else if (minPrice !== undefined) {
        where.price = MoreThanOrEqual(minPrice);
      } else if (maxPrice !== undefined) {
        where.price = LessThanOrEqual(maxPrice);
      }

      return this.productRepository.find({
        where,
        relations: {
          category: true,
        },
      });
    }

    const cachedProducts = await this.redisService.get('products');

    if (cachedProducts) {
      return JSON.parse(cachedProducts);
    }

    const products = await this.productRepository.find({
      relations: {
        category: true,
      },
    });

    await this.redisService.set('products', JSON.stringify(products));

    return products;
  }

  async getProductById(id: number) {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: {
        category: true,
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async createProduct(createProductDto: CreateProductDto) {
    const category = await this.categoryRepository.findOneBy({
      id: createProductDto.categoryId,
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const product = this.productRepository.create({
      name: createProductDto.name,
      price: createProductDto.price,
      category,
    });

    const savedProduct = await this.productRepository.save(product);

    await this.redisService.del('products');

    return savedProduct;
  }

  async updateProduct(id: number, updateProductDto: UpdateProductDto) {
    const product = await this.productRepository.findOneBy({ id });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (updateProductDto.categoryId !== undefined) {
      const category = await this.categoryRepository.findOneBy({
        id: updateProductDto.categoryId,
      });

      if (!category) {
        throw new NotFoundException('Category not found');
      }

      product.category = category;
    }

    if (updateProductDto.name !== undefined) {
      product.name = updateProductDto.name;
    }

    if (updateProductDto.price !== undefined) {
      product.price = updateProductDto.price;
    }

    const savedProduct = await this.productRepository.save(product);

    await this.redisService.del('products');

    return savedProduct;
  }

  async deleteProduct(id: number) {
    const result = await this.productRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException('Product not found');
    }

    await this.redisService.del('products');

    return { message: 'Product deleted successfully' };
  }
}
