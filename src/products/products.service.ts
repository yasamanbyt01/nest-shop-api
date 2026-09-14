import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductsService {
  private products = [
    {
      id: 1,
      name: 'Laptop',
      price: 1200,
    },
    {
      id: 2,
      name: 'Keyboard',
      price: 80,
    },
  ];

  getProducts() {
    return this.products;
  }

  getProductById(id: number) {
    return this.products.find((product) => product.id === id);
  }

  createProduct(createProductDto: CreateProductDto) {
    const newProduct = {
      id: this.products.length + 1,
      ...createProductDto,
    };

    this.products.push(newProduct);

    return newProduct;
  }
}
