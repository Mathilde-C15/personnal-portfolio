const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/sequelize');
const { Categorie } = require('./categorie.model');
const { Skill } = require('./skill.model');
const { Photo } = require('./photo.model');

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
        }
    },
    {
        sequelize,
        modelName: 'Project',
        tableName: 'project',
        timestamps: false
    }
);

Project.hasMany(Photo, {
    as: 'photos',
    foreignKey: 'id_project'
});

Project.belongsToMany(Categorie, {
    as: 'categories',
    through: 'category_project',
    timestamps: false,
    foreignKey: 'id_project',
    otherKey: 'id_category'
});

Project.belongsToMany(Skill, {
    as: 'skills',
    through: 'skill_project',
    timestamps: false,
    foreignKey: 'id_project',
    otherKey: 'id_skill'
});

module.exports = { Project };
