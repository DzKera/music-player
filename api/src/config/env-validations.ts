export function validateEnv(config: Record<string, unknown>) {
  const secret = config.JWT_SECRET;
  if (typeof secret !== 'string' || secret.length < 32) {
    throw new Error(
      'JWT_SECRET должен быть задан в .env и содержать не менее 32 символов',
    );
  }

  const expiresIn = Number(config.JWT_EXPIRES_IN_SECONDS ?? 3600);
  if (!Number.isInteger(expiresIn) || expiresIn <= 0) {
    throw new Error('JWT_EXPIRES_IN_SECONDS должен быть положительным целым');
  }

  return {
    ...config,
    JWT_EXPIRES_IN_SECONDS: expiresIn,
    JWT_ISSUER: config.JWT_ISSUER ?? 'music-api',
    JWT_AUDIENCE: config.JWT_AUDIENCE ?? 'music-api-clients',
  };
}
