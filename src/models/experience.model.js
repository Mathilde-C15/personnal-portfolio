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
        beginningDate: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },
        endDate: {
            type: DataTypes.DATEONLY,
            allowNull: false
        }
    },
    {
        sequelize,
        modelName: 'Experience',
        tableName: 'experience',
        timestamps: false
    }
);

module.exports = { Experience };
