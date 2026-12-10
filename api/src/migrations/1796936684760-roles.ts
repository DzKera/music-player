import { MigrationInterface, QueryRunner } from "typeorm";

export class Roles1796936684760 implements MigrationInterface {
    name = 'Roles1796936684760'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`track\` ADD \`isPublished\` tinyint NOT NULL DEFAULT 0`);
        await queryRunner.query(`ALTER TABLE \`album\` ADD \`isPublished\` tinyint NOT NULL DEFAULT 0`);
        await queryRunner.query(`ALTER TABLE \`artist\` ADD \`isPublished\` tinyint NOT NULL DEFAULT 0`);
        await queryRunner.query(`ALTER TABLE \`users\` ADD \`role\` enum ('user', 'admin') NOT NULL DEFAULT 'user'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`users\` DROP COLUMN \`role\``);
        await queryRunner.query(`ALTER TABLE \`artist\` DROP COLUMN \`isPublished\``);
        await queryRunner.query(`ALTER TABLE \`album\` DROP COLUMN \`isPublished\``);
        await queryRunner.query(`ALTER TABLE \`track\` DROP COLUMN \`isPublished\``);
    }

}
