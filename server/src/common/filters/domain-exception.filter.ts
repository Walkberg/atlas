import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';

const HTTP_STATUS_MAP: Record<string, number> = {
  PageNotFoundError: HttpStatus.NOT_FOUND,
  BlockNotFoundError: HttpStatus.NOT_FOUND,
  DatabaseNotFoundError: HttpStatus.NOT_FOUND,
  DatabasePropertyNotFoundError: HttpStatus.NOT_FOUND,
  DatabaseRowNotFoundError: HttpStatus.NOT_FOUND,
  DatabaseViewNotFoundError: HttpStatus.NOT_FOUND,
  SelectOptionNotFoundError: HttpStatus.NOT_FOUND,
  CannotDeleteTitlePropertyError: HttpStatus.BAD_REQUEST,
  NotPageOwnerError: HttpStatus.FORBIDDEN,
};

@Catch()
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof Error) {
      const status =
        HTTP_STATUS_MAP[exception.constructor.name] ??
        HTTP_STATUS_MAP[exception.name];

      if (status) {
        return response.status(status).json({
          statusCode: status,
          message: exception.message,
          error: exception.name,
        });
      }
    }

    // Rethrow unknown errors
    throw exception;
  }
}
