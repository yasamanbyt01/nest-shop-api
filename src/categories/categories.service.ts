import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Product } from '../products/entities/product.entity';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,

    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,

    private readonly redisService: RedisService,
  ) {}

  getCategories() {
    return this.categoryRepository.find({ order: { id: 'ASC' } });
  }

  async createCategory(createCategoryDto: CreateCategoryDto) {
    const category = this.categoryRepository.create(createCategoryDto);

    try {
      const saved = await this.categoryRepository.save(category);
      await this.redisService.del('products');
      return saved;
    } catch (error) {
      this.throwIfDuplicateSlug(error);
      throw error;
    }
  }

  async getCategoryById(id: number) {
    const category = await this.categoryRepository.findOneBy({ id });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async updateCategory(id: number, updateCategoryDto: UpdateCategoryDto) {
    const category = await this.categoryRepository.preload({
      id,
      ...updateCategoryDto,
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    try {
      const saved = await this.categoryRepository.save(category);
      await this.redisService.del('products');
      return saved;
    } catch (error) {
      this.throwIfDuplicateSlug(error);
      throw error;
    }
  }

  async deleteCategory(id: number) {
    const category = await this.categoryRepository.findOneBy({ id });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const productCount = await this.productRepository.count({
      where: { category: { id } },
    });

    if (productCount > 0) {
      throw new ConflictException(
        `این دسته‌بندی هنوز به ${productCount} محصول متصل است. ابتدا محصولات را به دسته‌بندی دیگری منتقل یا حذف کنید.`,
      );
    }

    await this.categoryRepository.delete(id);
    await this.redisService.del('products');

    return { message: 'Category deleted successfully' };
  }

  private throwIfDuplicateSlug(error: unknown): void {
    if (error instanceof QueryFailedError) {
      const driverError = error.driverError as { code?: string };
      if (
        driverError?.code === 'ER_DUP_ENTRY' ||
        driverError?.code === '23505'
      ) {
        throw new ConflictException(
          'یک دسته‌بندی با این slug از قبل وجود دارد.',
        );
      }
    }
  }
}
