"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { Gender, Prisma, Size } from "@prisma/client";

export type ProductSortOption = "newest" | "price_asc" | "price_desc";

interface PaginationOptions {
  page?: number;
  take?: number;
  gender?: Gender;
  searchQuery?: string;
  categoryId?: string;
  size?: Size;
  sortBy?: ProductSortOption;
  inStockOnly?: boolean;
  includeInactive?: boolean;
}

export const getPaginatedProductsWithImages = async ({
  page = 1,
  take = 12,
  gender,
  searchQuery,
  categoryId,
  size,
  sortBy = "newest",
  inStockOnly = false,
  includeInactive = false,
}: PaginationOptions) => {
  if (isNaN(Number(page))) page = 1;
  if (page < 1) page = 1;

  try {
    let allowInactive = false;
    if (includeInactive) {
      const session = await getServerSession(authOptions);
      const role = (session?.user as { role?: string } | undefined)?.role;
      allowInactive = role === "admin";
    }

    const whereCondition: Prisma.ProductWhereInput = {};
    if (!allowInactive) whereCondition.isActive = true;
    if (gender) whereCondition.gender = gender;
    if (categoryId) whereCondition.categoryId = categoryId;
    if (size) whereCondition.sizes = { has: size };
    if (inStockOnly) whereCondition.inStock = { gt: 0 };

    if (searchQuery) {
      whereCondition.OR = [
        {
          title: {
            contains: searchQuery,
            mode: "insensitive",
          },
        },
        {
          description: {
            contains: searchQuery,
            mode: "insensitive",
          },
        },
      ];
    }

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      sortBy === "price_asc"
        ? { price: "asc" }
        : sortBy === "price_desc"
        ? { price: "desc" }
        : { title: "asc" };

    const products = await prisma.product.findMany({
      take: take,
      skip: (page - 1) * take,
      where: whereCondition,
      orderBy,
      include: {
        ProductImage: {
          take: 2,
          select: {
            url: true,
          },
        },
      },
    });

    const totalCount = await prisma.product.count({
      where: whereCondition,
    });
    const totalPages = Math.ceil(totalCount / take);

    return {
      currentPage: page,
      totalPages: totalPages,
      products: products.map((product) => ({
        ...product,
        images: product.ProductImage.map((image) => image.url),
      })),
    };
  } catch (error) {
    console.error(error);
    throw new Error("No se pudo cargar los productos");
  }
};
