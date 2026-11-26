import { QueryFailedError } from 'typeorm';

export const isUniqueViolation = (error: unknown): boolean => {
  if (!(error instanceof QueryFailedError)) return false;

  return (error.driverError as { code?: string })?.code === 'ER_DUP_ENTRY';
};
