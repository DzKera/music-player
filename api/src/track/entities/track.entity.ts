import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Album } from '../../album/entities/album.entity.js';
import type { Relation } from 'typeorm';

@Entity('track')
export class Track {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 60 })
  name: string;

  @Column({ type: 'varchar', length: 15 })
  duration: string;

  @Column({ type: 'int' })
  number: number;

  @ManyToOne(() => Album, (album) => album.tracks)
  album: Relation<Album>;
}
