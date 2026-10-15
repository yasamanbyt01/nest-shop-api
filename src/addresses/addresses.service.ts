import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { Address } from './entities/address.entity';

@Injectable()
export class AddressesService {
  constructor(
    @InjectRepository(Address)
    private readonly addressRepository: Repository<Address>,
  ) {}

  async getUserAddresses(userId: number) {
    const addresses = await this.addressRepository.find({
      where: { user: { id: userId } },
      order: { isDefault: 'DESC', id: 'ASC' },
    });

    return addresses.map((address) => this.toResponse(address));
  }

  async createAddress(userId: number, dto: CreateAddressDto) {
    const existingAddresses = await this.addressRepository.find({
      where: { user: { id: userId } },
    });

    // A user's first address becomes their default automatically.
    const hasDefault = existingAddresses.some((address) => address.isDefault);
    const makeDefault =
      existingAddresses.length === 0 || !hasDefault || dto.isDefault === true;

    if (makeDefault) {
      await this.clearDefaultAddress(userId);
    }

    const address = this.addressRepository.create({
      ...dto,
      addressLine2: dto.addressLine2?.trim() || null,
      isDefault: makeDefault,
      user: { id: userId } as User,
    });

    const savedAddress = await this.addressRepository.save(address);
    return this.toResponse(savedAddress);
  }

  async updateAddress(
    userId: number,
    addressId: number,
    dto: UpdateAddressDto,
  ) {
    const address = await this.findOwnedAddress(userId, addressId);
    const wasDefault = address.isDefault;

    if (dto.isDefault === true) {
      await this.clearDefaultAddress(userId, addressId);
    }

    Object.assign(address, dto);
    if (dto.addressLine2 !== undefined) {
      address.addressLine2 = dto.addressLine2.trim() || null;
    }

    let savedAddress = await this.addressRepository.save(address);

    // If the default address was unset, select another address when available.
    if (wasDefault && dto.isDefault === false) {
      const remainingAddresses = await this.addressRepository.find({
        where: { user: { id: userId } },
        order: { id: 'ASC' },
      });
      const replacement = remainingAddresses.find(
        (item) => item.id !== address.id,
      );

      if (replacement) {
        replacement.isDefault = true;
        await this.addressRepository.save(replacement);
      } else {
        // Keep the only saved address as the default.
        address.isDefault = true;
        savedAddress = await this.addressRepository.save(address);
      }
    }

    return this.toResponse(savedAddress);
  }

  async setDefaultAddress(userId: number, addressId: number) {
    const selectedAddress = await this.findOwnedAddress(userId, addressId);
    await this.clearDefaultAddress(userId, addressId);

    selectedAddress.isDefault = true;
    const savedAddress = await this.addressRepository.save(selectedAddress);
    return this.toResponse(savedAddress);
  }

  async deleteAddress(userId: number, addressId: number) {
    const address = await this.findOwnedAddress(userId, addressId);
    const wasDefault = address.isDefault;

    await this.addressRepository.remove(address);

    if (wasDefault) {
      const remainingAddresses = await this.addressRepository.find({
        where: { user: { id: userId } },
        order: { id: 'ASC' },
      });

      if (remainingAddresses.length > 0) {
        remainingAddresses[0].isDefault = true;
        await this.addressRepository.save(remainingAddresses[0]);
      }
    }

    return { message: 'Address deleted successfully' };
  }

  private async findOwnedAddress(userId: number, addressId: number) {
    const address = await this.addressRepository.findOne({
      where: { id: addressId, user: { id: userId } },
    });

    // Returning 404 for another user's address avoids revealing its existence.
    if (!address) {
      throw new NotFoundException('Address not found');
    }

    return address;
  }

  private async clearDefaultAddress(userId: number, exceptId?: number) {
    const addresses = await this.addressRepository.find({
      where: { user: { id: userId } },
    });

    const addressesToUpdate = addresses.filter(
      (address) => address.id !== exceptId && address.isDefault,
    );

    if (addressesToUpdate.length === 0) {
      return;
    }

    for (const address of addressesToUpdate) {
      address.isDefault = false;
    }

    await this.addressRepository.save(addressesToUpdate);
  }

  private toResponse(address: Address) {
    return {
      id: address.id,
      name: address.name,
      type: address.type,
      addressLine1: address.addressLine1,
      ...(address.addressLine2 ? { addressLine2: address.addressLine2 } : {}),
      city: address.city,
      state: address.state,
      zipCode: address.zipCode,
      phone: address.phone,
      isDefault: address.isDefault,
    };
  }
}
