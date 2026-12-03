import { MigrationInterface, QueryRunner } from "typeorm";

export class AddArtistPhoto1796316037335 implements MigrationInterface {
    name = 'AddArtistPhoto1796316037335'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`track\` ADD \`number\` int NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`album\` ADD \`year\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`artist\` ADD \`photo\` varchar(250) NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`artist\` DROP COLUMN \`photo\``);
        await queryRunner.query(`ALTER TABLE \`album\` DROP COLUMN \`year\``);
        await queryRunner.query(`ALTER TABLE \`track\` DROP COLUMN \`number\``);
    }

}
