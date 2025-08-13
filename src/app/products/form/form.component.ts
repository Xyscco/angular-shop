// src/app/components/product-form/product-form.component.ts
import { Component, OnInit, OnDestroy, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { CreateProductRequest, Product } from '../product';
import { ProductService } from '../product.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './form.component.html',
  styleUrls: ['./form.component.scss']
})
export class ProductFormComponent implements OnInit, OnDestroy {
  @Input() editProduct: Product | null = null;
  @Output() productSaved = new EventEmitter<Product>();
  @Output() formCancelled = new EventEmitter<void>();

  productForm!: FormGroup;
  loading = false;
  productTypes: string[] = [];
  isEditMode = false;

  private destroy$ = new Subject<void>();

  // Tipos de produtos predefinidos
  private defaultProductTypes = [
    'smartphone',
    'notebook',
    'tablet',
    'audio',
    'tv',
    'console',
    'camera',
    'monitor',
    'wearable',
    'acessorio'
  ];

  constructor(
    private fb: FormBuilder,
    private productService: ProductService
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.loadProductTypes();
    
    if (this.editProduct) {
      this.isEditMode = true;
      this.populateForm(this.editProduct);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm(): void {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
      type: ['', Validators.required],
      value: [0, [Validators.required, Validators.min(0.01)]],
      valueOff: [0, [Validators.required, Validators.min(0.01)]],
      rating: [0, [Validators.required, Validators.min(1), Validators.max(5)]],
      reviews: [0, [Validators.required, Validators.min(0)]],
      image: ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/)]],
      isSale: [false]
    });

    // Validação customizada para garantir que value-off <= value
    this.productForm.get('valueOff')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.validatePrices();
      });

    this.productForm.get('value')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.validatePrices();
      });
  }

  private validatePrices(): void {
    const value = this.productForm.get('value')?.value;
    const valueOff = this.productForm.get('valueOff')?.value;

    if (value && valueOff && valueOff > value) {
      this.productForm.get('valueOff')?.setErrors({ priceInvalid: true });
    } else {
      const valueOffControl = this.productForm.get('valueOff');
      if (valueOffControl?.errors?.['priceInvalid']) {
        delete valueOffControl.errors['priceInvalid'];
        if (Object.keys(valueOffControl.errors).length === 0) {
          valueOffControl.setErrors(null);
        }
      }
    }
  }

  private populateForm(product: Product): void {
    this.productForm.patchValue({
      name: product.name,
      description: product.description,
      type: product.type,
      value: product.value,
      valueOff: product['value-off'],
      rating: product.rating,
      reviews: product.reviews,
      image: product.image,
      isSale: product.isSale
    });
  }

  private loadProductTypes(): void {
    this.productService.getProductTypes()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (types) => {
          this.productTypes = [...new Set([...this.defaultProductTypes, ...types])];
        },
        error: () => {
          // Fallback para tipos padrão
          this.productTypes = this.defaultProductTypes;
        }
      });
  }

  onSubmit(): void {
    if (this.productForm.valid) {
      this.loading = true;
      
      const formValue = this.productForm.value;
      const productData: CreateProductRequest = {
        name: formValue.name,
        description: formValue.description,
        type: formValue.type,
        value: Number(formValue.value),
        'value-off': Number(formValue.valueOff),
        rating: Number(formValue.rating),
        reviews: Number(formValue.reviews),
        image: formValue.image,
        isSale: formValue.isSale
      };

      const operation = this.isEditMode 
        ? this.productService.updateProduct(this.editProduct!.id, productData)
        : this.productService.createProduct(productData);

      operation
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (product) => {
            this.productSaved.emit(product);
            if (!this.isEditMode) {
              this.resetForm();
            }
            this.loading = false;
          },
          error: () => {
            this.loading = false;
          }
        });
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    this.formCancelled.emit();
    if (!this.isEditMode) {
      this.resetForm();
    }
  }

  onGenerateRandomImage(): void {
    const randomId = Math.floor(Math.random() * 1000);
    const imageUrl = `https://picsum.photos/300/300?random=${randomId}`;
    this.productForm.patchValue({ image: imageUrl });
  }

  onToggleSale(): void {
    const isSale = this.productForm.get('isSale')?.value;
    if (!isSale) {
      // Se não está em promoção, iguala os preços
      const value = this.productForm.get('value')?.value;
      this.productForm.patchValue({ valueOff: value });
    }
  }

  private resetForm(): void {
    this.productForm.reset();
    this.productForm.patchValue({
      value: 0,
      valueOff: 0,
      rating: 0,
      reviews: 0,
      isSale: false
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.productForm.controls).forEach(key => {
      const control = this.productForm.get(key);
      control?.markAsTouched();
    });
  }

  // Getters para facilitar acesso aos controles no template
  get name() { return this.productForm.get('name'); }
  get description() { return this.productForm.get('description'); }
  get type() { return this.productForm.get('type'); }
  get value() { return this.productForm.get('value'); }
  get valueOff() { return this.productForm.get('valueOff'); }
  get rating() { return this.productForm.get('rating'); }
  get reviews() { return this.productForm.get('reviews'); }
  get image() { return this.productForm.get('image'); }
  get isSale() { return this.productForm.get('isSale'); }

  // Método para verificar se um campo tem erro
  hasError(fieldName: string, errorType?: string): boolean {
    const field = this.productForm.get(fieldName);
    if (errorType) {
      return !!(field?.hasError(errorType) && field?.touched);
    }
    return !!(field?.invalid && field?.touched);
  }

  // Método para obter mensagem de erro
  getErrorMessage(fieldName: string): string {
    const field = this.productForm.get(fieldName);
    if (field?.errors && field?.touched) {
      const errors = field.errors;
      
      if (errors['required']) return `${this.getFieldLabel(fieldName)} é obrigatório`;
      if (errors['minlength']) return `${this.getFieldLabel(fieldName)} deve ter pelo menos ${errors['minlength'].requiredLength} caracteres`;
      if (errors['maxlength']) return `${this.getFieldLabel(fieldName)} deve ter no máximo ${errors['maxlength'].requiredLength} caracteres`;
      if (errors['min']) return `${this.getFieldLabel(fieldName)} deve ser maior que ${errors['min'].min}`;
      if (errors['max']) return `${this.getFieldLabel(fieldName)} deve ser menor que ${errors['max'].max}`;
      if (errors['pattern']) return `${this.getFieldLabel(fieldName)} deve ser uma URL válida`;
      if (errors['priceInvalid']) return 'Preço promocional não pode ser maior que o preço original';
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      name: 'Nome',
      description: 'Descrição',
      type: 'Tipo',
      value: 'Preço',
      valueOff: 'Preço promocional',
      rating: 'Avaliação',
      reviews: 'Número de avaliações',
      image: 'URL da imagem'
    };
    return labels[fieldName] || fieldName;
  }
}