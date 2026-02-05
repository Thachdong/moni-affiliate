import { getSchemaPath } from '@nestjs/swagger';
import { AppResponseDto } from '../dtos/app-response.dto';

export function buildAppResponseSchema(model: Function, isArray = false) {
  const dataSchema = isArray
    ? { type: 'array', items: { $ref: getSchemaPath(model) } }
    : { $ref: getSchemaPath(model) };

  return {
    schema: {
      allOf: [
        { $ref: getSchemaPath(AppResponseDto) },
        { properties: { data: dataSchema } },
      ],
    },
  };
}
