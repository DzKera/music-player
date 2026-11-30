import { MigrationInterface, QueryRunner } from "typeorm";

export class TrackHistory1796022283250 implements MigrationInterface {
    name = 'TrackHistory1796022283250'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`track_history\` (\`id\` int NOT NULL AUTO_INCREMENT, \`userId\` int NOT NULL, \`trackId\` int NOT NULL, \`datetime\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`track_history\` ADD CONSTRAINT \`FK_4a0e83a01c3b3419af9439d6adc\` FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`track_history\` ADD CONSTRAINT \`FK_5f2ca26a0442cb3ce7cc47f8cf2\` FOREIGN KEY (\`trackId\`) REFERENCES \`track\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`track_history\` DROP FOREIGN KEY \`FK_5f2ca26a0442cb3ce7cc47f8cf2\``);
        await queryRunner.query(`ALTER TABLE \`track_history\` DROP FOREIGN KEY \`FK_4a0e83a01c3b3419af9439d6adc\``);
        await queryRunner.query(`DROP TABLE \`track_history\``);
    }

}
