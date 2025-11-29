// env.d.ts
namespace NodeJS {
  export interface ProcessEnv {
    NODE_ENV: 'development' | 'production' | 'test';
    NEXTAUTH_SECRET: string;
    NEXTAUTH_URL: string;
    DATABASE_URL: string;
    EMAIL_SERVER?: string;
    EMAIL_FROM?: string;
  }
}