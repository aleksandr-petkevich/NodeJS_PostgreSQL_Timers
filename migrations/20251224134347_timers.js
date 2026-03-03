/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("timers", (table) => {
    table.string("id").notNullable().unique();
    table.string("username", 255);
    table.string("isActive");
    table.bigInteger("start");
    table.bigInteger("end");
    table.string("description");
    table.integer("progress");
    table.integer("duration");
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTable("timers");
};
