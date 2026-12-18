import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { Response } from 'express';
import { map, type Observable } from 'rxjs';

export interface ApiResponse<T = unknown> {
  success: true;
  statusCode: number;
  message: string;
  data: T | null;
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T>> {
    const response = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(
      map((payload) => {
        let message = 'Success';
        let data: unknown = payload ?? null;

        if (typeof payload === 'string') {
          message = payload;
          data = null;
        } else if (
          payload &&
          typeof payload === 'object' &&
          !Array.isArray(payload) &&
          'message' in payload &&
          typeof (payload as Record<string, unknown>).message === 'string'
        ) {
          const { message: msg, ...rest } = payload as Record<string, unknown>;
          message = msg as string;
          data = Object.keys(rest).length > 0 ? rest : null;
        }

        return {
          success: true,
          statusCode: response.statusCode,
          message,
          data: data as T | null,
        };
      }),
    );
  }
}
