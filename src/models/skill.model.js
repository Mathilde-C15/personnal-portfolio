const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/sequelize');
const { SkillCategory } = require('./skillCategory.model');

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
        },
        id_skill_category: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: SkillCategory,
                key: 'id'
            }
        }
    },
    {
        sequelize,
        modelName: 'Skill',
        tableName: 'skill',
        timestamps: false
    }
);

Skill.belongsTo(SkillCategory, {
    foreignKey: 'id_skill_category'
});

SkillCategory.hasMany(Skill, {
    foreignKey: 'id_skill_category'
});

module.exports = { Skill };
