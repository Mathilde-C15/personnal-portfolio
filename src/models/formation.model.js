const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/sequelize');

class Formation extends Model {}

Formation.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        place: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        date: {
            type: DataTypes.DATEONLY,
            allowNull: false
        }
    },
    {
        sequelize,
        modelName: 'Formation',
        tableName: 'formation'
    }
);

module.exports = { Formation };
