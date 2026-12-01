const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/sequelize');

class User extends Model {}

User.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        email: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true
        },
        phone: {
            type: DataTypes.STRING(20),
            allowNull: false
        },
        name: {
            type: DataTypes.STRING(50),
            allowNull: false
        },
        familyName: {
            type: DataTypes.STRING(50),
            allowNull: false
        },
        password: {
            type: DataTypes.STRING(256),
            allowNull: false
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        birthdate: {
            type: DataTypes.STRING(20),
            allowNull: false
        },
        github: {
            type: DataTypes.STRING(256),
            allowNull: true
        },
        linkedin: {
            type: DataTypes.STRING(256),
            allowNull: true
        },
        cv: {
            field: 'srcCV',
            type: DataTypes.STRING(256),
            allowNull: true
        },
        id_picture: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    },
    {
        sequelize,
        modelName: 'User',
        tableName: 'user',
        timestamps: false
    }
);

module.exports = { User };
