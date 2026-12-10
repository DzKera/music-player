import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Album } from '../../album/entities/album.entity.js';
import type { Relation } from 'typeorm';

@Entity('artist')
export class Artist {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 250, nullable: true })
  photo: string | null;

  @Column({ type: 'varchar', length: 60 })
  name: string;

  @Column({ type: 'varchar', length: 250 })
  info: string;

  @Column({ type: 'boolean', default: false })
  isPublished: boolean;

  @OneToMany(() => Album, (album) => album.artist)
  albums: Relation<Album[]>;
}
