import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';

import { Track } from '../../track/entities/track.entity.js';
import { Artist } from '../../artist/entities/artist.entity.js';

@Entity('album')
export class Album {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 60 })
  name: string;

  @Column({ type: 'varchar', length: 250 })
  img: string;

  @Column({ type: 'int', nullable: true })
  year: number | null;

  @ManyToOne(() => Artist, (artist) => artist.albums)
  artist: Relation<Artist>;

  @Column({ type: 'boolean', default: false })
  isPublished: boolean;

  @OneToMany(() => Track, (track) => track.album)
  tracks: Relation<Track[]>;
}
