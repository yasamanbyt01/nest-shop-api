import { InjectRepository } from '@nestjs/typeorm';
import {
  Between,
  FindOptionsWhere,
  LessThanOrEqual,
  Like,
  MoreThanOrEqual,
  Raw,
  Repository,
  QueryFailedError,
} from 'typeorm';
import { Product } from './entities/product.entity';
import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Review } from '../reviews/schemas/review.schema';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Category } from '../categories/entities/category.entity';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,

    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,

    private readonly redisService: RedisService,

    @InjectModel(Review.name)
    private readonly reviewModel: Model<Review>,
  ) {}

  async getProducts(
    search?: string,
    categoryId?: number,
    minPrice?: number,
    maxPrice?: number,
    page?: number,
    limit?: number,
    tag?: string,
  ) {
    const hasFilters =
      search ||
      categoryId !== undefined ||
      minPrice !== undefined ||
      maxPrice !== undefined ||
      tag !== undefined;

    const hasPagination = page !== undefined || limit !== undefined;

    if (!hasFilters && !hasPagination) {
      const cachedProducts = await this.redisService.get('products');

      if (cachedProducts) {
        return JSON.parse(cachedProducts);
      }

      const products = await this.productRepository.find({
        relations: {
          category: true,
        },
        order: {
          id: 'ASC',
        },
      });

      await this.redisService.set('products', JSON.stringify(products));

      return products;
    }

    const where: FindOptionsWhere<Product> = {};

    if (search) {
      where.name = Like(`%${search}%`);
    }

    if (categoryId !== undefined) {
      where.category = {
        id: categoryId,
      };
    }

    if (tag !== undefined) {
      where.tags = Raw((alias) => `JSON_CONTAINS(${alias}, :tag)`, {
        tag: JSON.stringify(tag),
      });
    }

    if (minPrice !== undefined && maxPrice !== undefined) {
      where.price = Between(minPrice, maxPrice);
    } else if (minPrice !== undefined) {
      where.price = MoreThanOrEqual(minPrice);
    } else if (maxPrice !== undefined) {
      where.price = LessThanOrEqual(maxPrice);
    }

    if (!hasPagination) {
      return this.productRepository.find({
        where,
        relations: {
          category: true,
        },
        order: {
          id: 'ASC',
        },
      });
    }

    const currentPage = page ?? 1;
    const currentLimit = limit ?? 10;
    const skip = (currentPage - 1) * currentLimit;

    const [products, total] = await this.productRepository.findAndCount({
      where,
      relations: {
        category: true,
      },
      skip,
      take: currentLimit,
      order: {
        id: 'ASC',
      },
    });

    return {
      data: products,
      meta: {
        page: currentPage,
        limit: currentLimit,
        total,
        totalPages: Math.ceil(total / currentLimit),
      },
    };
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

    const { categoryId, ...productData } = createProductDto;

    const product = this.productRepository.create({
      ...productData,
      category,
    });

    let savedProduct: Product;
    try {
      savedProduct = await this.productRepository.save(product);
    } catch (error) {
      this.throwIfDuplicateSku(error);
      throw error;
    }

    await this.redisService.del('products');

    return this.getProductById(savedProduct.id);
  }

  async updateProduct(id: number, updateProductDto: UpdateProductDto) {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: {
        category: true,
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const { categoryId, ...productData } = updateProductDto;

    Object.assign(product, productData);

    if (categoryId !== undefined) {
      const category = await this.categoryRepository.findOneBy({
        id: categoryId,
      });

      if (!category) {
        throw new NotFoundException('Category not found');
      }

      product.category = category;
    }

    let savedProduct: Product;
    try {
      savedProduct = await this.productRepository.save(product);
    } catch (error) {
      this.throwIfDuplicateSku(error);
      throw error;
    }

    await this.redisService.del('products');

    return this.getProductById(savedProduct.id);
  }

  async deleteProduct(id: number) {
    const product = await this.productRepository.findOneBy({ id });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const result = await this.productRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException('Product not found');
    }

    await this.redisService.del('products');

    // Reviews live in MongoDB and do not have a relational FK to Product.
    // Product deletion should still succeed if the optional cleanup is unavailable.
    try {
      await this.reviewModel.deleteMany({ productId: id }).exec();
    } catch (error) {
      this.logger.error(
        `Product ${id} was deleted, but its MongoDB reviews could not be cleaned up.`,
        error instanceof Error ? error.stack : undefined,
      );
    }

    return { message: 'Product deleted successfully' };
  }

  private throwIfDuplicateSku(error: unknown): void {
    if (error instanceof QueryFailedError) {
      const driverError = error.driverError as { code?: string };
      if (
        driverError?.code === 'ER_DUP_ENTRY' ||
        driverError?.code === '23505'
      ) {
        throw new ConflictException('محصولی با این SKU از قبل وجود دارد.');
      }
    }
  }
}
