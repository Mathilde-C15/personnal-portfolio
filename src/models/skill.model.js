const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/sequelize');

class Skill extends Model {}

Skill.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: DataTypes.STRING(100),
            allowNull: false
        }
    },
    {
        sequelize,
        modelName: 'Skill',
        tableName: 'skill'
    }
);

module.exports = { Skill };
