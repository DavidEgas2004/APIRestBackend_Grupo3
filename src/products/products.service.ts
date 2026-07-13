import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { ProductRequestDto } from './dto/product-request.dto';
import { ResourceNotFoundException } from '../common/exceptions/app-exceptions';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async createProduct(request: ProductRequestDto): Promise<Product> {
    const product = this.productRepository.create({
      name: request.name,
      price: request.price.toFixed(2),
      description: request.description,
      amount: request.amount,
      imageUrl: request.imageUrl,
    });
    return this.productRepository.save(product);
  }

  async readProduct(id: number): Promise<Product> {
    return this.findProductEntity(id);
  }

  async readAllProducts(): Promise<Product[]> {
    return this.productRepository.find();
  }

  async updateProduct(id: number, request: ProductRequestDto): Promise<Product> {
    const product = await this.findProductEntity(id);

    product.name = request.name;
    product.price = request.price.toFixed(2);
    product.description = request.description;
    product.amount = request.amount;
    product.imageUrl = request.imageUrl;

    return this.productRepository.save(product);
  }

  async deleteProduct(id: number): Promise<void> {
    const product = await this.findProductEntity(id);
    await this.productRepository.remove(product);
  }

  async findProductEntity(id: number): Promise<Product> {
    const product = await this.productRepository.findOne({ where: { productId: id } });
    if (!product) {
      throw new ResourceNotFoundException(`Producto no encontrado con id: ${id}`);
    }
    return product;
  }
}
