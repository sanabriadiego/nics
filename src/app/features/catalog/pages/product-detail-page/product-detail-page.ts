import { HttpClient } from '@angular/common/http';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subject, catchError, combineLatest, map, of, startWith, switchMap } from 'rxjs';
import { Product } from '../../models/product';
import { ProductGalleryComponent } from '../../components/product-gallery/product-gallery';

interface DetailState {
  loading: boolean;
  error: boolean;
  store: boolean;
  product: Product | null;
}

@Component({
  selector: 'app-product-detail-page',
  imports: [RouterLink, ProductGalleryComponent],
  templateUrl: './product-detail-page.html',
  styleUrl: './product-detail-page.scss'
})
export class ProductDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly http = inject(HttpClient);
  private readonly reload = new Subject<void>();
  readonly state = toSignal(combineLatest([this.route.paramMap, this.route.data]).pipe(
    switchMap(([params, data]) => {
      const store = data['source'] === 'physical-store';
      const initial: DetailState = { loading: true, error: false, store, product: null };
      return this.reload.pipe(
        startWith(undefined),
        switchMap(() => this.http.get<Product[]>(store
          ? '/assets/data/physical-store-products.json' : '/assets/data/products.json').pipe(
          map(products => ({ loading: false, error: false, store,
            product: products.find(product => product.id === params.get('id')) ?? null })),
          catchError(() => of({ ...initial, loading: false, error: true })),
          startWith(initial)
        ))
      );
    })
  ), { initialValue: { loading: true, error: false, store: false, product: null } as DetailState });
  readonly backLink = computed(() => this.state().store ? '/tienda-fisica' : '/catalog');
  readonly backLabel = computed(() => this.state().store ? 'Volver a Tienda física' : 'Volver al catálogo');
  readonly variants = computed(() => (this.state().product?.priceOptions ?? []).map(option => ({
    ...option,
    group: this.state().product?.measurementGroups?.find(group => group.title === option.label)
  })));
  readonly otherGroups = computed(() => this.state().product?.measurementGroups?.filter(group =>
    !this.variants().some(variant => variant.group === group)) ?? []);
  retry(): void { this.reload.next(); }
}
