'use strict';

const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('fiche')
        .setDescription('Afficher la fiche d\'un membre')
        .setDMPermission(false)
        .addUserOption(opt =>
            opt.setName('membre')
                .setDescription('Membre cible (défaut : vous)')
                .setRequired(false)
        ),

    async execute(interaction) {
        const cible = interaction.options.getUser('membre') || interaction.user;
        const membre = await interaction.guild.members.fetch(cible.id).catch(() => null);

        if (!membre) {
            return interaction.reply({
                content: '[ERREUR] Membre introuvable sur ce serveur.',
                ephemeral: true
            });
        }

        const roles = membre.roles.cache
            .filter(r => r.id !== interaction.guild.id)
            .sort((a, b) => b.position - a.position)
            .map(r => r.name);

        const dateCreation = Math.floor(cible.createdTimestamp / 1000);
        const dateArrivee = Math.floor(membre.joinedTimestamp / 1000);

        const embed = new EmbedBuilder()
            .setColor(membre.roles.highest?.color || 0x2B3A55)
            .setTitle(`FICHE — ${cible.tag}`)
            .setThumbnail(cible.displayAvatarURL({ size: 256 }))
            .addFields(
                { name: 'Identifiant', value: cible.id, inline: true },
                { name: 'Surnom', value: membre.nickname || 'Aucun', inline: true },
                { name: 'Bot', value: cible.bot ? 'Oui' : 'Non', inline: true },
                { name: 'Compte créé', value: `<t:${dateCreation}:R>`, inline: true },
                { name: 'A rejoint', value: `<t:${dateArrivee}:R>`, inline: true },
                { name: 'Rôle le plus haut', value: `${membre.roles.highest}`, inline: true },
                { name: `Rôles (${roles.length})`, value: roles.length > 0 ? roles.join(', ').substring(0, 1000) : 'Aucun', inline: false }
            )
            .setFooter({ text: 'Division Vanguard — Fiche membre' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
