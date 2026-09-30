import {
  IsArray,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';

export class CreateProductDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsString()
  @MinLength(1)
  sku: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  originalPrice?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5)
  rating?: number;

  @IsString()
  @MinLength(1)
  description: string;

  @IsString()
  @MinLength(1)
  longDescription: string;

  @IsInt()
  @Min(0)
  stockCount: number;

  @IsString()
  @MinLength(1)
  seller: string;

  @IsArray()
  @IsString({ each: true })
  features: string[];

  @IsArray()
  colors: {
    name: string;
    value: string;
    hex: string;
  }[];

  @IsArray()
  @IsString({ each: true })
  sizes: string[];

  @IsArray()
  @IsString({ each: true })
  images: string[];

  @IsArray()
  @IsString({ each: true })
  tags: string[];

  @IsObject()
  specifications: Record<string, string | number>;

  @IsObject()
  shippingInfo: {
    freeOver: number;
    delivery: string;
    returns: string;
  };

  @IsInt()
  @Min(1)
  categoryId: number;
}
