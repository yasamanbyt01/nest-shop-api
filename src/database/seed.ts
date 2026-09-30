import 'reflect-metadata';

import { DataSource } from 'typeorm';

import { Category } from '../categories/entities/category.entity';
import { Product } from '../products/entities/product.entity';
import { productsSeed } from './seed-data/products.seed';

const dataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 3306),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,

  // IMPORTANT:
  // The seed must NEVER modify the database structure.
  synchronize: false,

  entities: [Category, Product],
});

async function seed() {
  try {
    await dataSource.initialize();

    console.log('Database connected.');
    console.log(`Seeding ${productsSeed.length} products...`);

    let created = 0;
    let updated = 0;

    await dataSource.transaction(async (manager) => {
      const categories = await manager.find(Category);

      for (const seedProduct of productsSeed) {
        const category = categories.find(
          (item) => item.slug === seedProduct.categorySlug,
        );

        if (!category) {
          throw new Error(
            `Category "${seedProduct.categorySlug}" was not found.`,
          );
        }

        const { categorySlug, ...productData } = seedProduct;

        const existingProduct = await manager.findOne(Product, {
          where: {
            sku: seedProduct.sku,
          },
        });

        if (existingProduct) {
          manager.merge(Product, existingProduct, {
            ...productData,
            category,
          });

          await manager.save(Product, existingProduct);

          updated++;
          console.log(`Updated: ${seedProduct.sku} - ${seedProduct.name}`);
        } else {
          const newProduct = manager.create(Product, {
            ...productData,
            category,
          });

          await manager.save(Product, newProduct);

          created++;
          console.log(`Created: ${seedProduct.sku} - ${seedProduct.name}`);
        }
      }
    });

    console.log('');
    console.log('Seed completed successfully.');
    console.log(`Created: ${created}`);
    console.log(`Updated: ${updated}`);
    console.log(`Total processed: ${productsSeed.length}`);
  } catch (error) {
    console.error('');
    console.error('Seed failed.');
    console.error(error);

    process.exitCode = 1;
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

seed();
