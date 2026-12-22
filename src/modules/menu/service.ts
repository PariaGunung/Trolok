import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { AppError } from "@/lib/api-response";
import { slugifyCategory } from "@/lib/format";
import type {
  CreateCategoryInput,
  CreateMenuItemInput,
  UpdateCategoryInput,
  UpdateMenuItemInput,
} from "./schema";
import type {
  MenuCatalogResponseDTO,
  MenuItemDTO,
  PublicCategoryDTO,
} from "./types";

const menuItemSelect = {
  id: true,
  categoryId: true,
  name: true,
  description: true,
  price: true,
  isAvailable: true,
  imageUrl: true,
  updatedAt: true,
  category: {
    select: {
      name: true,
      slug: true,
    },
  },
} satisfies Prisma.MenuItemSelect;

type MenuItemRow = Prisma.MenuItemGetPayload<{
  select: typeof menuItemSelect;
}>;

function toMenuItemDTO(row: MenuItemRow): MenuItemDTO {
  return {
    id: row.id,
    categoryId: row.categoryId,
    categoryName: row.category.name,
    categorySlug: row.category.slug,
    name: row.name,
    description: row.description,
    price: row.price,
    isAvailable: row.isAvailable,
    imageUrl: row.imageUrl,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getCategories(): Promise<PublicCategoryDTO[]> {
  return prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      sortOrder: true,
    },
  });
}

export async function getMenuCatalog(filters?: {
  categorySlug?: string;
  query?: string;
}): Promise<MenuCatalogResponseDTO> {
  const where: Prisma.MenuItemWhereInput = {};
  if (filters?.categorySlug && filters.categorySlug !== "semua") {
    where.category = { slug: filters.categorySlug };
  }
  if (filters?.query && filters.query.trim().length > 0) {
    where.name = { contains: filters.query.trim(), mode: "insensitive" };
  }

  const [categories, rows] = await Promise.all([
    getCategories(),
    prisma.menuItem.findMany({
      where,
      select: menuItemSelect,
      orderBy: [
        { category: { sortOrder: "asc" } },
        { isAvailable: "desc" },
        { name: "asc" },
      ],
    }),
  ]);

  return {
    categories,
    items: rows.map(toMenuItemDTO),
  };
}

export async function getAdminMenuItems(filters?: {
  categoryId?: string;
  availability?: "all" | "available" | "unavailable";
}): Promise<MenuItemDTO[]> {
  const where: Prisma.MenuItemWhereInput = {};
  if (filters?.categoryId) {
    where.categoryId = filters.categoryId;
  }
  if (filters?.availability === "available") {
    where.isAvailable = true;
  } else if (filters?.availability === "unavailable") {
    where.isAvailable = false;
  }

  const rows = await prisma.menuItem.findMany({
    where,
    select: menuItemSelect,
    orderBy: [{ category: { sortOrder: "asc" } }, { name: "asc" }],
  });

  return rows.map(toMenuItemDTO);
}

export async function createCategory(
  input: CreateCategoryInput
): Promise<PublicCategoryDTO> {
  const slug = slugifyCategory(input.name);
  if (!slug) {
    throw new AppError(400, "INVALID_SLUG", "Nama kategori tidak valid.");
  }

  return prisma.category.create({
    data: {
      name: input.name,
      slug,
      sortOrder: input.sortOrder ?? 0,
    },
    select: {
      id: true,
      name: true,
      slug: true,
      sortOrder: true,
    },
  });
}

export async function updateCategory(
  id: string,
  input: UpdateCategoryInput
): Promise<PublicCategoryDTO> {
  const data: Prisma.CategoryUpdateInput = {};
  if (input.name !== undefined) {
    const slug = slugifyCategory(input.name);
    if (!slug) {
      throw new AppError(400, "INVALID_SLUG", "Nama kategori tidak valid.");
    }
    data.name = input.name;
    data.slug = slug;
  }
  if (input.sortOrder !== undefined) {
    data.sortOrder = input.sortOrder;
  }

  return prisma.category.update({
    where: { id },
    data,
    select: {
      id: true,
      name: true,
      slug: true,
      sortOrder: true,
    },
  });
}

export async function createMenuItem(
  input: CreateMenuItemInput
): Promise<MenuItemDTO> {
  const category = await prisma.category.findUnique({
    where: { id: input.categoryId },
    select: { id: true },
  });
  if (!category) {
    throw new AppError(404, "CATEGORY_NOT_FOUND", "Kategori tidak ditemukan.");
  }

  const row = await prisma.menuItem.create({
    data: {
      categoryId: input.categoryId,
      name: input.name,
      description: input.description ?? null,
      price: input.price,
      isAvailable: input.isAvailable ?? true,
      imageUrl: input.imageUrl ?? null,
    },
    select: menuItemSelect,
  });

  return toMenuItemDTO(row);
}

export async function updateMenuItem(
  id: string,
  input: UpdateMenuItemInput
): Promise<MenuItemDTO> {
  if (input.categoryId !== undefined) {
    const category = await prisma.category.findUnique({
      where: { id: input.categoryId },
      select: { id: true },
    });
    if (!category) {
      throw new AppError(
        404,
        "CATEGORY_NOT_FOUND",
        "Kategori tidak ditemukan."
      );
    }
  }

  const data: Prisma.MenuItemUpdateInput = {};
  if (input.categoryId !== undefined) {
    data.category = { connect: { id: input.categoryId } };
  }
  if (input.name !== undefined) {
    data.name = input.name;
  }
  if (input.description !== undefined) {
    data.description = input.description;
  }
  if (input.price !== undefined) {
    data.price = input.price;
  }
  if (input.isAvailable !== undefined) {
    data.isAvailable = input.isAvailable;
  }
  if (input.imageUrl !== undefined) {
    data.imageUrl = input.imageUrl;
  }

  const row = await prisma.menuItem.update({
    where: { id },
    data,
    select: menuItemSelect,
  });

  return toMenuItemDTO(row);
}

export async function setMenuItemAvailability(
  id: string,
  isAvailable: boolean
): Promise<MenuItemDTO> {
  const row = await prisma.menuItem.update({
    where: { id },
    data: { isAvailable },
    select: menuItemSelect,
  });

  return toMenuItemDTO(row);
}
