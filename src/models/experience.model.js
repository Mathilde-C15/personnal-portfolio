const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/sequelize');

class Experience extends Model {}

Experience.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        domain: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        companyName: {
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
        },
        duration: {
            type: DataTypes.STRING(20),
            allowNull: false
        }
    },
    {
        sequelize,
        modelName: 'Experience',
        tableName: 'experience'
    }
);

module.exports = { Experience };
