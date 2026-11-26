import { initialData } from './seed';
import prisma from '../lib/prisma';
import bcryptjs from 'bcryptjs';

async function main() {
  console.log('Iniciando limpieza de base de datos...');

  // 1. Borrar registros previos en orden de dependencias
  await prisma.orderItem.deleteMany();
  await prisma.orderAddress.deleteMany();
  await prisma.order.deleteMany();
  await prisma.userAddress.deleteMany();
  await prisma.user.deleteMany();
  await prisma.deliveryZone.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  console.log('Limpieza completada.');

  // 2. Seeding Delivery Zones (Colonias de Tlapa de Comonfort)
  console.log('Creando zonas de entrega locales...');
  const deliveryZones = [
    { name: 'Centro', deliveryFee: 15.00 },
    { name: 'San Francisco', deliveryFee: 20.00 },
    { name: 'El Tepeyac', deliveryFee: 20.00 },
    { name: 'Contlalco', deliveryFee: 25.00 },
    { name: 'Loma Bonita', deliveryFee: 30.00 },
    { name: 'Aviación', deliveryFee: 25.00 },
    { name: 'Caltitlán', deliveryFee: 20.00 },
    { name: 'Retiro en Tienda', deliveryFee: 0.00 }
  ];

  await prisma.deliveryZone.createMany({
    data: deliveryZones
  });

  // 3. Seeding Users (Admin y Usuario de prueba)
  console.log('Creando usuarios de prueba...');
  const adminPassword = bcryptjs.hashSync('admin123', 10);
  const userPassword = bcryptjs.hashSync('user123', 10);

  const users = [
    {
      name: 'Administrador Delfi',
      email: 'admin@delfistore.com',
      password: adminPassword,
      role: 'admin' as const,
    },
    {
      name: 'Juan Pérez',
      email: 'juan@gmail.com',
      password: userPassword,
      role: 'user' as const,
    }
  ];

  await prisma.user.createMany({
    data: users
  });

  // 4. Seeding Categories
  console.log('Creando categorías...');
  const { categories, products } = initialData;

  const categoriesData = categories.map((name) => ({ name }));

  await prisma.category.createMany({
    data: categoriesData
  });

  const categoriesDB = await prisma.category.findMany();

  const categoriesMap = categoriesDB.reduce((map, category) => {
    map[category.name.toLowerCase()] = category.id;
    return map;
  }, {} as Record<string, string>);

  // 5. Seeding Products & ProductImages
  console.log('Creando productos e imágenes...');
  for (const product of products) {
    const { type, images, ...rest } = product;

    const dbProduct = await prisma.product.create({
      data: {
        ...rest,
        categoryId: categoriesMap[type.toLowerCase()] || categoriesMap['shirts']
      }
    });

    const imagesData = images.map(image => ({
      url: image,
      productId: dbProduct.id
    }));

    await prisma.productImage.createMany({
      data: imagesData
    });
  }

  console.log('Semilla ejecutada con éxito (Seed completado).');
}

(() => {
  if (process.env.NODE_ENV === 'production') return;
  main()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
})();