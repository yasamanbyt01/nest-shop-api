import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt/jwt.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles/roles.guard';
import { UserRole } from '../users/enums/user-role.enum';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { AddressesService } from './addresses.service';

type AuthenticatedRequest = Request & {
  user: {
    userId: number;
    email: string;
    role: UserRole;
  };
};

@ApiTags('Addresses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('addresses')
export class AddressesController {
  constructor(private readonly addressesService: AddressesService) {}

  @Get()
  getMyAddresses(@Req() request: AuthenticatedRequest) {
    return this.addressesService.getUserAddresses(request.user.userId);
  }

  // Admin-only, read-only address lookup for the customer detail screen.
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get('admin/users/:userId')
  getUserAddressesForAdmin(@Param('userId', ParseIntPipe) userId: number) {
    return this.addressesService.getUserAddresses(userId);
  }

  @Post()
  createAddress(
    @Req() request: AuthenticatedRequest,
    @Body() createAddressDto: CreateAddressDto,
  ) {
    return this.addressesService.createAddress(
      request.user.userId,
      createAddressDto,
    );
  }

  @Patch(':id')
  updateAddress(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAddressDto: UpdateAddressDto,
  ) {
    return this.addressesService.updateAddress(
      request.user.userId,
      id,
      updateAddressDto,
    );
  }

  @Patch(':id/default')
  setDefaultAddress(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.addressesService.setDefaultAddress(request.user.userId, id);
  }

  @Delete(':id')
  deleteAddress(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.addressesService.deleteAddress(request.user.userId, id);
  }
}
