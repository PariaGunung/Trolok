export interface PublicCategoryDTO {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
}

export interface MenuItemDTO {
  id: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  name: string;
  description: string | null;
  price: number;
  isAvailable: boolean;
  imageUrl: string | null;
  updatedAt: string;
}

export interface MenuCatalogResponseDTO {
  categories: PublicCategoryDTO[];
  items: MenuItemDTO[];
}
