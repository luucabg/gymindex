import type {SquareEnvironment} from './square-environment.ts';

// Student Stripe connections are sandbox-only. The SaaS subscription is separate.
export function tuitionSetup(stripeSandbox:boolean,environment:SquareEnvironment|null,country?:string) {
 const square=environment!==null&&(country==='ES'||country==='IE');
 return {stripe:stripeSandbox,square,sandbox:stripeSandbox||(square&&environment==='sandbox')};
}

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
