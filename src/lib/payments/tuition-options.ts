export type TuitionProvider = 'manual' | 'stripe' | 'square';
export type TuitionOptions = {
 preferred: TuitionProvider | null;
 stripe_ready: boolean;
 square_ready: boolean;
};

export function availableTuitionProviders(interval: string, options: TuitionOptions): TuitionProvider[] {
 return ['manual', ...(options.stripe_ready && interval === 'month' ? ['stripe'] : []),
  ...(options.square_ready ? ['square'] : [])] as TuitionProvider[];
}

export function initialTuitionProvider(interval: string, options: TuitionOptions): TuitionProvider | '' {
 const preferred = options.preferred || 'manual';
 return availableTuitionProviders(interval, options).includes(preferred) ? preferred : '';
}
