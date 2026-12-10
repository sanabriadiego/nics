import { Pipe, PipeTransform } from '@angular/core';

const BOLIVIANOS = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 2 });

/** Formatea un importe en bolivianos: `formatBs(1500)` → «1500 Bs». */
export function formatBs(amount: number): string {
  return `${BOLIVIANOS.format(amount)} Bs`;
}

/** Uso en plantillas: `{{ product.price | bsPrice }}`. */
@Pipe({ name: 'bsPrice' })
export class BsPricePipe implements PipeTransform {
  transform(amount: number | null | undefined): string {
    return amount === null || amount === undefined ? '' : formatBs(amount);
  }
}
