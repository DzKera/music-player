import { QueryFailedError } from 'typeorm';

const driverCode = (error: unknown): string | undefined =>
  error instanceof QueryFailedError
    ? (error.driverError as { code?: string })?.code
    : undefined;

export const isUniqueViolation = (error: unknown): boolean =>
  driverCode(error) === 'ER_DUP_ENTRY';

export const isForeignKeyViolation = (error: unknown): boolean => {
  const code = driverCode(error);
  return code === 'ER_ROW_IS_REFERENCED_2' || code === 'ER_ROW_IS_REFERENCED';
};
