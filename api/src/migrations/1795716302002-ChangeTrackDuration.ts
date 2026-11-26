import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChangeTrackDuration1795716302002 implements MigrationInterface {
  name = 'ChangeTrackDuration1795716302002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`track\` DROP COLUMN \`duration\``);
    await queryRunner.query(
      `ALTER TABLE \`track\` ADD \`duration\` varchar(15) NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`track\` DROP COLUMN \`duration\``);
    await queryRunner.query(
      `ALTER TABLE \`track\` ADD \`duration\` varchar(5) NOT NULL`,
    );
  }
}
