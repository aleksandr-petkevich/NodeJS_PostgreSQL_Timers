/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("sessions", (table) => {
    table.string("id");
    table.string("user_id").notNullable().unique();
    // table.foreign("user_id").references("timers.id");
    table.string("session_id").notNullable().unique();
    table.string("username");
    table.string("password");
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTable("sessions");
};
