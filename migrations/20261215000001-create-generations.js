'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('generations', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      type: {
        type: Sequelize.ENUM('lyrics', 'prompt'),
        allowNull: false,
      },
      inputs: {
        type: Sequelize.JSONB,
        allowNull: false,
      },
      output: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    // Index for user-specific queries (most common filter)
    await queryInterface.addIndex('generations', ['user_id', 'created_at']);

    // Index for type-based filtering
    await queryInterface.addIndex('generations', ['type']);

    // Composite index for user + type queries
    await queryInterface.addIndex('generations', ['user_id', 'type', 'created_at']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('generations');
  },
};
