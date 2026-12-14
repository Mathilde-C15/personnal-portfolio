const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/sequelize');

class Categorie extends Model {}

Categorie.init(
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
        modelName: 'Categorie',
        tableName: 'category',
        timestamps: false
    }
);

module.exports = { Categorie };
