import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateShippingAddressDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name: string;

  @IsString()
  @MinLength(7)
  @MaxLength(40)
  phone: string;

  @IsString()
  @MinLength(1)
  @MaxLength(500)
  addressLine1: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  addressLine2?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  city: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  state: string;

  @IsString()
  @MinLength(1)
  @MaxLength(30)
  zipCode: string;
}
