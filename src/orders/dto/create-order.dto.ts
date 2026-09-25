import { IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateOrderDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  userId?: number;

  @IsNumber()
  @Min(0)
  total: number;

  @IsString()
  status: string;
}
