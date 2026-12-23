import { MigrationInterface, QueryRunner } from 'typeorm';

export class WidenRequiredAction1798000000000 implements MigrationInterface {
  name = 'WidenRequiredAction1798000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "sites"."events" ALTER COLUMN "required_action" TYPE character varying(2000)`,
    );
    await queryRunner.query(`
      UPDATE "sites"."events" AS e
         SET "required_action" = ct."conditions_comment"
        FROM "sites"."conditions_text" AS ct
       WHERE ct."event_id" = e."id"
         AND (e."required_action" IS NULL OR btrim(e."required_action") = '')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "sites"."events" ALTER COLUMN "required_action" TYPE character varying(500)`,
    );
  }
}
