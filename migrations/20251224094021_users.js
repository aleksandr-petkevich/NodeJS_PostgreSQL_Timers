/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("users", (table) => {
    table.string("id").notNullable().unique();
    table.string("username").notNullable().unique();
    table.string("password").notNullable();
    // table.string("user_id").notNullable().unique();
    // table.foreign("user_id").references("timers.id");
    // table.string("session_id").notNullable().unique();
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTable("users");
};
