import { MigrationInterface, QueryRunner } from "typeorm";

export class HistoryListenAndAddTrack1796507192583 implements MigrationInterface {
    name = 'HistoryListenAndAddTrack1796507192583'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`track\` ADD \`audio\` varchar(255) NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`track\` DROP COLUMN \`audio\``);
    }

}
