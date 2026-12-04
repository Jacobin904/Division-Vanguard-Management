'use strict';

const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rapport')
        .setDescription('Soumettre un rapport d\'activité')
        .setDMPermission(false)
        .addStringOption(opt =>
            opt.setName('type')
                .setDescription('Type de rapport')
                .setRequired(true)
                .addChoices(
                    { name: 'Opération', value: 'operation' },
                    { name: 'Formation', value: 'formation' },
                    { name: 'Incident', value: 'incident' },
                    { name: 'Autre', value: 'autre' }
                )
        )
        .addStringOption(opt =>
            opt.setName('contenu')
                .setDescription('Contenu du rapport')
                .setRequired(true)
        ),

    async execute(interaction) {
        const type = interaction.options.getString('type');
        const contenu = interaction.options.getString('contenu');

        const embed = new EmbedBuilder()
            .setColor(0x3498DB)
            .setTitle('RAPPORT SOUMIS')
            .addFields(
                { name: 'Type', value: type, inline: true },
                { name: 'Auteur', value: `${interaction.user.tag}`, inline: true },
                { name: 'Date', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true },
                { name: 'Contenu', value: contenu.substring(0, 1000), inline: false }
            )
            .setFooter({ text: 'Division Vanguard — Rapport d\'activité' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
