const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/sequelize');

class SkillCategory extends Model {}

SkillCategory.init(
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
        modelName: 'SkillCategory',
        tableName: 'skill_category',
        timestamps: false
    }
);

module.exports = { SkillCategory };