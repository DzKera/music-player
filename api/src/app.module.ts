import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlbumModule } from './album/album.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ArtistModule } from './artist/artist.module.js';
import { TrackModule } from './track/track.module.js';
import CONNECTIONS from './database/db.connection.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ConfigModule } from '@nestjs/config';
import { TrackHistoryModule } from './track-history/track-history.module.js';
import { validateEnv } from './config/env-validations.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'api',
    }),
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
    }),

    TypeOrmModule.forRoot({
      ...CONNECTIONS,
      synchronize: false,
      autoLoadEntities: true,
    }),
    ArtistModule,
    AlbumModule,
    TrackModule,
    UsersModule,
    AuthModule,
    TrackHistoryModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
