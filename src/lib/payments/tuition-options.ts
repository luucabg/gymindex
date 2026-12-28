import type {SquareEnvironment} from './square-environment.ts';

export function tuitionSetup(connect:'live'|'sandbox'|null,environment:SquareEnvironment|null,country?:string) {
 const square=environment!==null&&(country==='ES'||country==='IE');
 return {stripe:connect!==null,square,sandbox:connect==='sandbox'||(square&&environment==='sandbox')};
}

export type TuitionProvider = 'manual' | 'stripe' | 'square';
export type TuitionOptions = {
 preferred: TuitionProvider | null;
 stripe_ready: boolean;
 stripe_sandbox?:boolean;
 square_sandbox?:boolean;
 square_ready: boolean;
};

export function availableTuitionProviders(interval: string, options: TuitionOptions): TuitionProvider[] {
 return ['manual', ...(options.stripe_ready && ['month','once','enrolment'].includes(interval) ? ['stripe'] : []),
  ...(options.square_ready ? ['square'] : [])] as TuitionProvider[];
}

export function initialTuitionProvider(interval: string, options: TuitionOptions): TuitionProvider | '' {
 const preferred = options.preferred || 'manual';
 return availableTuitionProviders(interval, options).includes(preferred) ? preferred : '';
}
