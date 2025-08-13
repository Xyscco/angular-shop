// src/app/services/product.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreateProductRequest, Product, ProductFilters } from './product';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly baseUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  // Buscar todos os produtos
  getAllProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.baseUrl}/products`);
  }

  // Buscar produto por ID
  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/products/${id}`);
  }

  // Criar novo produto
  createProduct(product: CreateProductRequest): Observable<Product> {
    return this.http.post<Product>(`${this.baseUrl}/products`, product);
  }

  // Atualizar produto
  updateProduct(id: number, product: Partial<CreateProductRequest>): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/products/${id}`, product);
  }

  // Atualizar produto parcialmente
  patchProduct(id: number, product: Partial<CreateProductRequest>): Observable<Product> {
    return this.http.patch<Product>(`${this.baseUrl}/products/${id}`, product);
  }

  // Deletar produto
  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/products/${id}`);
  }

  // Buscar produtos por tipo
  getProductsByType(type: string): Observable<Product[]> {
    const params = new HttpParams().set('type', type);
    return this.http.get<Product[]>(`${this.baseUrl}/products`, { params });
  }

  // Buscar produtos em promoção
  getProductsOnSale(): Observable<Product[]> {
    const params = new HttpParams().set('isSale', 'true');
    return this.http.get<Product[]>(`${this.baseUrl}/products`, { params });
  }

  // Buscar produtos com filtros
  getProductsWithFilters(filters: ProductFilters): Observable<Product[]> {
    let params = new HttpParams();

    if (filters.type) {
      params = params.set('type', filters.type);
    }
    if (filters.isSale !== undefined) {
      params = params.set('isSale', filters.isSale.toString());
    }
    if (filters.minRating) {
      params = params.set('rating_gte', filters.minRating.toString());
    }
    if (filters.maxPrice) {
      params = params.set('value_lte', filters.maxPrice.toString());
    }
    if (filters.minPrice) {
      params = params.set('value_gte', filters.minPrice.toString());
    }

    return this.http.get<Product[]>(`${this.baseUrl}/products`, { params });
  }

  // Buscar produtos com paginação
  getProductsPaginated(page: number = 1, limit: number = 10): Observable<Product[]> {
    const params = new HttpParams()
      .set('_page', page.toString())
      .set('_limit', limit.toString());

    return this.http.get<Product[]>(`${this.baseUrl}/products`, { params });
  }

  // Buscar produtos com ordenação
  getProductsSorted(sortBy: string = 'id', order: 'asc' | 'desc' = 'asc'): Observable<Product[]> {
    const params = new HttpParams()
      .set('_sort', sortBy)
      .set('_order', order);

    return this.http.get<Product[]>(`${this.baseUrl}/products`, { params });
  }

  // Buscar produtos por texto (busca no nome e descrição)
  searchProducts(query: string): Observable<Product[]> {
    const params = new HttpParams().set('q', query);
    return this.http.get<Product[]>(`${this.baseUrl}/products`, { params });
  }

  // Obter tipos únicos de produtos
  getProductTypes(): Observable<string[]> {
    return this.http.get<string[]>(`${this.baseUrl}/products/types`);
  }

  // Método alternativo para obter tipos (caso a API não tenha endpoint específico)
  getProductTypesFromProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.baseUrl}/products`);
  }

  // Buscar produtos com filtros avançados e paginação
  getProductsAdvanced(options: {
    page?: number;
    limit?: number;
    sortBy?: string;
    order?: 'asc' | 'desc';
    filters?: ProductFilters;
    search?: string;
  }): Observable<Product[]> {
    let params = new HttpParams();

    // Paginação
    if (options.page) {
      params = params.set('_page', options.page.toString());
    }
    if (options.limit) {
      params = params.set('_limit', options.limit.toString());
    }

    // Ordenação
    if (options.sortBy) {
      params = params.set('_sort', options.sortBy);
    }
    if (options.order) {
      params = params.set('_order', options.order);
    }

    // Busca
    if (options.search) {
      params = params.set('q', options.search);
    }

    // Filtros
    if (options.filters) {
      if (options.filters.type) {
        params = params.set('type', options.filters.type);
      }
      if (options.filters.isSale !== undefined) {
        params = params.set('isSale', options.filters.isSale.toString());
      }
      if (options.filters.minRating) {
        params = params.set('rating_gte', options.filters.minRating.toString());
      }
      if (options.filters.maxPrice) {
        params = params.set('value_lte', options.filters.maxPrice.toString());
      }
      if (options.filters.minPrice) {
        params = params.set('value_gte', options.filters.minPrice.toString());
      }
    }

    return this.http.get<Product[]>(`${this.baseUrl}/products`, { params });
  }
}