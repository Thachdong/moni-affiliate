import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';

export const validateConfig = async <T extends object>(
  configClass: new () => T,
  configObject: Record<string, unknown>,
): Promise<void> => {
  try {
    const config = plainToClass(configClass, configObject, {
      enableImplicitConversion: true,
    });

    const errors = await validate(config);

    if (errors.length > 0) {
      const errorMessages = errors.map((err) =>
        Object.values(err.constraints || {}).join(', '),
      );

      throw new Error(
        `Configuration validation failed: ${configClass.name} - ${errorMessages.join('; ')}`,
      );
    }
  } catch (error) {
    throw error;
  }
};
