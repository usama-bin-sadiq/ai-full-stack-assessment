'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface, Sequelize) {
    const email = 'demo@songstudio.test';
    const existing = await queryInterface.sequelize.query(
      `SELECT id FROM users WHERE email = $1`,
      { bind: [email], type: Sequelize.QueryTypes.SELECT }
    );

    if (existing.length > 0) {
      return; // Idempotent: skip if demo user already exists
    }

    const passwordHash = await bcrypt.hash('DemoPass123!', 10);
    const now = new Date();

    await queryInterface.bulkInsert(
      'users',
      [
        {
          id: '11111111-1111-1111-1111-111111111111',
          email,
          password_hash: passwordHash,
          credits: 50,
          created_at: now,
          updated_at: now,
        },
      ],
      {}
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', { email: 'demo@songstudio.test' }, {});
  },
};
