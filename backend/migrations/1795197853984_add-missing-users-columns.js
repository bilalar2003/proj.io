
/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
export const shorthands = undefined;

/**
 * Add gender and date of birth to users.
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
export const up = (pgm) => {
    pgm.addColumns('users', {
        gender: {
            type: 'varchar(20)'
        },
        date_of_birth: {
            type: 'date'
        }
    });
};

/**
 * Remove gender and date of birth from users.
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
export const down = (pgm) => {
    pgm.dropColumns('users', ['gender', 'date_of_birth']);
};
