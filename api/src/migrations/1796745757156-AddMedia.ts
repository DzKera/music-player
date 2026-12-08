import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMedia1796745757156 implements MigrationInterface {
    name = 'AddMedia1796745757156'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`track\` ADD \`youtubeUrl\` varchar(500) NULL`);
        await queryRunner.query(`ALTER TABLE \`track\` ADD \`audioUrl\` varchar(500) NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`track\` DROP COLUMN \`audioUrl\``);
        await queryRunner.query(`ALTER TABLE \`track\` DROP COLUMN \`youtubeUrl\``);
    }

}
