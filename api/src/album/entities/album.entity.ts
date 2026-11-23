import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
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

  @ManyToOne(() => Artist, (artist) => artist.albums)
  artist: Artist[];

  @OneToMany(() => Track, (track) => track.album)
  tracks: Track[];
}
