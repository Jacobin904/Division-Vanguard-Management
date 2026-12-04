'use strict';

const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('former')
        .setDescription('Afficher les informations de formation')
        .setDMPermission(false)
        .addStringOption(opt =>
            opt.setName('module')
                .setDescription('Module de formation')
                .setRequired(false)
                .addChoices(
                    { name: 'Accueil', value: 'accueil' },
                    { name: 'Règlement', value: 'reglement' },
                    { name: 'Hiérarchie', value: 'hierarchie' },
                    { name: 'Opérations', value: 'operations' }
                )
        ),

    async execute(interaction) {
        const module = interaction.options.getString('module') || 'accueil';

        const modules = {
            accueil: {
                titre: 'FORMATION — ACCUEIL',
                description: 'Bienvenue dans le programme de formation de la Division Vanguard.',
                couleur: 0x3498DB,
                champs: [
                    { name: 'Étapes', value: '1. Lecture du règlement\n2. Présentation\n3. Formation initiale\n4. Première opération', inline: false }
                ]
            },
            reglement: {
                titre: 'FORMATION — RÈGLEMENT',
                description: 'Le règlement est la base de notre fonctionnement.',
                couleur: 0xE67E22,
                champs: [
                    { name: 'Points essentiels', value: '• Respect mutuel\n• Langue française\n• Obéissance hiérarchique\n• Confidentialité', inline: false }
                ]
            },
            hierarchie: {
                titre: 'FORMATION — HIÉRARCHIE',
                description: 'Notre structure militaire assure l\'efficacité.',
                couleur: 0x9B59B6,
                champs: [
                    { name: 'Structure', value: '• État-Major\n• Officiers généraux\n• Officiers supérieurs\n• Sous-officiers\n• Militaires du rang', inline: false }
                ]
            },
            operations: {
                titre: 'FORMATION — OPÉRATIONS',
                description: 'Les opérations sont le cœur de notre activité.',
                couleur: 0x2E7D32,
                champs: [
                    { name: 'Types', value: '• Missions tactiques\n• Opérations spéciales\n• Exercices\n• Compétitions', inline: false }
                ]
            }
        };

        const m = modules[module];
        const embed = new EmbedBuilder()
            .setColor(m.couleur)
            .setTitle(m.titre)
            .setDescription(m.description)
            .addFields(m.champs)
            .setFooter({ text: 'Division Vanguard — Formation' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
