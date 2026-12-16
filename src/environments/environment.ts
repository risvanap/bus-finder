import { generatedEnvironment } from './environment.generated';

export interface AppEnvironment {
  production: boolean;
  supabaseUrl: string;
  supabaseAnonKey: string;
}

export const environment: AppEnvironment = {
  production: false,
  supabaseUrl: generatedEnvironment.supabaseUrl,
  supabaseAnonKey: generatedEnvironment.supabaseAnonKey,
};
