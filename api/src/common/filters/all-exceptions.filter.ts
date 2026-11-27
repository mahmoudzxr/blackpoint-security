import {
  Catch,
  ExceptionFilter,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    console.error('Unhandled exception caught in filter:', exception);
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'INTERNAL_ERROR';
    let message = 'An unexpected error occurred';
    let fields: Record<string, string[]> | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'object' && res !== null) {
        const body = res as any;
        message = body.message || exception.message;
        if (Array.isArray(body.message)) {
          fields = {};
          for (const msg of body.message) {
            const [key, ...rest] = msg.split(' ');
            if (!fields[key]) fields[key] = [];
            fields[key].push(rest.join(' '));
          }
          message = 'Validation failed';
        }
        if (status === HttpStatus.UNAUTHORIZED) {
          code = 'UNAUTHORIZED';
          message = 'Authentication required';
        } else if (status === HttpStatus.FORBIDDEN) {
          code = 'FORBIDDEN';
          message = 'Insufficient permissions';
        } else if (status === HttpStatus.NOT_FOUND) {
          code = 'NOT_FOUND';
        } else if (status === HttpStatus.BAD_REQUEST) {
          code = 'VALIDATION_ERROR';
        } else if (status === HttpStatus.CONFLICT) {
          code = 'CONFLICT';
        } else if (status === HttpStatus.TOO_MANY_REQUESTS) {
          code = 'RATE_LIMITED';
        }
      }
    }

    response.status(status).json({
      data: null,
      meta: {},
      error: {
        code,
        message,
        ...(fields ? { fields } : {}),
      },
    });
  }
}

