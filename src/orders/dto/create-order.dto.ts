import {
  ArrayMinSize,
  IsArray,
  IsDefined,
  IsEnum,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

import { CreateOrderItemDto } from './create-order-item.dto';
import { CreateShippingAddressDto } from './create-shipping-address.dto';
import { DeliveryOption } from '../enums/delivery-option.enum';
import { PaymentMethod } from '../enums/payment-method.enum';

export class CreateOrderDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];

  @IsDefined()
  @ValidateNested()
  @Type(() => CreateShippingAddressDto)
  shippingAddress: CreateShippingAddressDto;

  @IsEnum(DeliveryOption)
  deliveryOption: DeliveryOption;

  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;
}
