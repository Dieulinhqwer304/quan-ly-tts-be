export default () => {
  const port = parseInt(process.env.PORT || '3000', 10);

  return {
    port,
    app: {
      baseUrl: process.env.APP_BASE_URL || `http://localhost:${port}`,
    },
    database: {
      driver: (process.env.DATABASE_DRIVER || process.env.DB_DRIVER || 'sqljs').toLowerCase(),
      synchronize: process.env.TYPEORM_SYNCHRONIZE !== 'false',
    },
    mongo: {
      uri: process.env.MONGO_URI,
    },
    postgres: {
      config: {
        host: process.env.POSTGRES_HOST || process.env.DB_HOST,
        port: parseInt((process.env.POSTGRES_PORT || process.env.DB_PORT || '5432') as string, 10) || 5432,
        username: process.env.POSTGRES_USER || process.env.DB_USERNAME,
        password: process.env.POSTGRES_PASSWORD || process.env.DB_PASSWORD,
        database: process.env.POSTGRES_DB || process.env.DB_NAME,
      },
    },
    jwt: {
      secret: process.env.JWT_SECRET,
      refreshSecret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
      refreshExpiresIn: process.env.JWT_REFRESH_EXPIRESIN || '7d',
      signOptions: {
        expiresIn: process.env.JWT_EXPIRESIN,
      },
    },
    mailer: {
      host: process.env.MAILER_HOST,
      port: parseInt(process.env.MAILER_PORT as string, 10) || 587,
      secure: process.env.MAILER_SECURE === 'true',
      from: process.env.MAILER_FROM || 'TTS Learning <no-reply@tts-learning.local>',
      user: process.env.MAILER_USER,
      pass: process.env.MAILER_PASS,
      previewOnly: process.env.MAILER_PREVIEW_ONLY === 'true' || !process.env.MAILER_HOST,
    },
    sqljs: {
      location: process.env.SQLJS_LOCATION || 'data/tts-learning.sqljs',
      autoSave: process.env.SQLJS_AUTOSAVE !== 'false',
    },
    minio: {
      endpoint: process.env.MINIO_ENDPOINT || 'localhost',
      port: parseInt(process.env.MINIO_PORT as string, 10) || 9000,
      useSSL: process.env.MINIO_USE_SSL === 'true',
      accessKey: process.env.MINIO_ACCESS_KEY,
      secretKey: process.env.MINIO_SECRET_KEY,
      bucket: process.env.MINIO_BUCKET || 'tts-learning',
    },
    storage: {
      driver: (process.env.STORAGE_DRIVER || 'local').toLowerCase(),
      localRoot: process.env.STORAGE_LOCAL_ROOT || 'uploads',
    },
  };
};
