const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/sequelize');

class Photo extends Model {}

Photo.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        image_path: {
            type: DataTypes.STRING(256),
            allowNull: false
        },
        alt: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        id_project: {
            type: DataTypes.INTEGER,
            allowNull: true
        }
    },
    {
        sequelize,
        modelName: 'Photo',
        tableName: 'picture',
        timestamps: false
    }
);

module.exports = { Photo };
