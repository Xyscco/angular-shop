// src/app/models/product.interface.ts
export interface Product {
  id: number;
  name: string;
  description: string;
  rating: number;
  reviews: number;
  value: number;
  'value-off': number;
  type: string;
  isSale: boolean;
  image: string;
}

export interface CreateProductRequest {
  name: string;
  description: string;
  rating: number;
  reviews: number;
  value: number;
  'value-off': number;
  type: string;
  isSale: boolean;
  image: string;
}

export interface UpdateProductRequest extends Partial<CreateProductRequest> {
  id: number;
}

export interface ProductFilters {
  type?: string;
  isSale?: boolean;
  minRating?: number;
  maxPrice?: number;
  minPrice?: number;
}