import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUser1795721870155 implements MigrationInterface {
  name = 'AddUser1795721870155';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`users\` (\`id\` int NOT NULL AUTO_INCREMENT, \`username\` varchar(32) NOT NULL, \`passwordHash\` varchar(300) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), UNIQUE INDEX \`UQ_users_username\` (\`username\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX \`UQ_users_username\` ON \`users\``);
    await queryRunner.query(`DROP TABLE \`users\``);
  }
}
