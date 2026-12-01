const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/sequelize');

class Project extends Model {}

Project.init(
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
        description: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        id_skill: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        id_categorie: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    },
    {
        sequelize,
        modelName: 'Project',
        tableName: 'project'
    }
);

module.exports = { Project };
