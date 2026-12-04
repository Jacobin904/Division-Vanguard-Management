'use strict';

const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

const fs = require('fs');
const path = require('path');

const FICHIER_SANCTIONS = path.join(__dirname, '..', 'data', 'sanctions.json');

function chargerSanctions() {
    try {
        const dossier = path.dirname(FICHIER_SANCTIONS);
        if (!fs.existsSync(dossier)) fs.mkdirSync(dossier, { recursive: true });
        if (!fs.existsSync(FICHIER_SANCTIONS)) {
            fs.writeFileSync(FICHIER_SANCTIONS, JSON.stringify({ sanctions: [] }, null, 2));
            return { sanctions: [] };
        }
        return JSON.parse(fs.readFileSync(FICHIER_SANCTIONS, 'utf8'));
    } catch {
        return { sanctions: [] };
    }
}

function sauvegarderSanctions(donnees) {
    try {
        const dossier = path.dirname(FICHIER_SANCTIONS);
        if (!fs.existsSync(dossier)) fs.mkdirSync(dossier, { recursive: true });
        fs.writeFileSync(FICHIER_SANCTIONS, JSON.stringify(donnees, null, 2));
    } catch (erreur) {
        console.error('[SANCTION] Erreur sauvegarde :', erreur.message);
    }
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('sanction')
        .setDescription('Système de sanctions (Staff uniquement)')
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .setDMPermission(false)
        .addSubcommand(sub =>
            sub.setName('warn')
                .setDescription('Avertir un membre')
                .addUserOption(opt => opt.setName('membre').setDescription('Membre cible').setRequired(true))
                .addStringOption(opt => opt.setName('raison').setDescription('Raison').setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('mute')
                .setDescription('Réduire au silence un membre')
                .addUserOption(opt => opt.setName('membre').setDescription('Membre cible').setRequired(true))
                .addIntegerOption(opt => opt.setName('duree').setDescription('Durée en minutes').setRequired(true))
                .addStringOption(opt => opt.setName('raison').setDescription('Raison').setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('kick')
                .setDescription('Expulser un membre')
                .addUserOption(opt => opt.setName('membre').setDescription('Membre cible').setRequired(true))
                .addStringOption(opt => opt.setName('raison').setDescription('Raison').setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('ban')
                .setDescription('Bannir un membre')
                .addUserOption(opt => opt.setName('membre').setDescription('Membre cible').setRequired(true))
                .addStringOption(opt => opt.setName('raison').setDescription('Raison').setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('historique')
                .setDescription('Voir l\'historique d\'un membre')
                .addUserOption(opt => opt.setName('membre').setDescription('Membre cible').setRequired(true))
        ),

    async execute(interaction) {
        const sousCommande = interaction.options.getSubcommand();
        const cible = interaction.options.getUser('membre');
        const raison = interaction.options.getString('raison');
        const membre = interaction.guild.members.cache.get(cible.id);

        if (sousCommande === 'warn') {
            if (!membre) return interaction.reply({ content: '[ERREUR] Membre introuvable.', ephemeral: true });

            const donnees = chargerSanctions();
            donnees.sanctions.unshift({
                id: Date.now(),
                type: 'warn',
                cible: cible.id,
                cibleTag: cible.tag,
                modérateur: interaction.user.id,
                modérateurTag: interaction.user.tag,
                raison,
                date: new Date().toISOString()
            });
            sauvegarderSanctions(donnees);

            const embed = new EmbedBuilder()
                .setColor(0xF39C12)
                .setTitle('AVERTISSEMENT')
                .addFields(
                    { name: 'Membre', value: `${cible.tag}`, inline: true },
                    { name: 'Modérateur', value: `${interaction.user.tag}`, inline: true },
                    { name: 'Raison', value: raison, inline: false }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });

            try {
                await cible.send({
                    content: `Vous avez reçu un avertissement sur **${interaction.guild.name}**.\nRaison : ${raison}`
                });
            } catch {}
        }

        else if (sousCommande === 'mute') {
            if (!membre) return interaction.reply({ content: '[ERREUR] Membre introuvable.', ephemeral: true });

            const duree = interaction.options.getInteger('duree');

            try {
                await membre.timeout(duree * 60 * 1000, raison);

                const donnees = chargerSanctions();
                donnees.sanctions.unshift({
                    id: Date.now(),
                    type: 'mute',
                    cible: cible.id,
                    cibleTag: cible.tag,
                    modérateur: interaction.user.id,
                    modérateurTag: interaction.user.tag,
                    raison,
                    duree: `${duree} minutes`,
                    date: new Date().toISOString()
                });
                sauvegarderSanctions(donnees);

                const embed = new EmbedBuilder()
                    .setColor(0xE67E22)
                    .setTitle('MUTE')
                    .addFields(
                        { name: 'Membre', value: `${cible.tag}`, inline: true },
                        { name: 'Durée', value: `${duree} minutes`, inline: true },
                        { name: 'Raison', value: raison, inline: false }
                    )
                    .setTimestamp();

                await interaction.reply({ embeds: [embed] });
            } catch (erreur) {
                await interaction.reply({ content: `[ERREUR] ${erreur.message}`, ephemeral: true });
            }
        }

        else if (sousCommande === 'kick') {
            if (!membre) return interaction.reply({ content: '[ERREUR] Membre introuvable.', ephemeral: true });

            try {
                await membre.kick(raison);

                const donnees = chargerSanctions();
                donnees.sanctions.unshift({
                    id: Date.now(),
                    type: 'kick',
                    cible: cible.id,
                    cibleTag: cible.tag,
                    modérateur: interaction.user.id,
                    modérateurTag: interaction.user.tag,
                    raison,
                    date: new Date().toISOString()
                });
                sauvegarderSanctions(donnees);

                const embed = new EmbedBuilder()
                    .setColor(0xE74C3C)
                    .setTitle('EXCLUSION')
                    .addFields(
                        { name: 'Membre', value: `${cible.tag}`, inline: true },
                        { name: 'Raison', value: raison, inline: false }
                    )
                    .setTimestamp();

                await interaction.reply({ embeds: [embed] });
            } catch (erreur) {
                await interaction.reply({ content: `[ERREUR] ${erreur.message}`, ephemeral: true });
            }
        }

        else if (sousCommande === 'ban') {
            try {
                await interaction.guild.members.ban(cible, { reason: raison, deleteMessageDays: 0 });

                const donnees = chargerSanctions();
                donnees.sanctions.unshift({
                    id: Date.now(),
                    type: 'ban',
                    cible: cible.id,
                    cibleTag: cible.tag,
                    modérateur: interaction.user.id,
                    modérateurTag: interaction.user.tag,
                    raison,
                    date: new Date().toISOString()
                });
                sauvegarderSanctions(donnees);

                const embed = new EmbedBuilder()
                    .setColor(0xC0392B)
                    .setTitle('BANISSEMENT')
                    .addFields(
                        { name: 'Membre', value: `${cible.tag}`, inline: true },
                        { name: 'Raison', value: raison, inline: false }
                    )
                    .setTimestamp();

                await interaction.reply({ embeds: [embed] });
            } catch (erreur) {
                await interaction.reply({ content: `[ERREUR] ${erreur.message}`, ephemeral: true });
            }
        }

        else if (sousCommande === 'historique') {
            const donnees = chargerSanctions();
            const historique = donnees.sanctions.filter(s => s.cible === cible.id).slice(0, 10);

            if (historique.length === 0) {
                return interaction.reply({
                    content: `[INFORMATION] Aucun antécédent pour ${cible.tag}.`,
                    ephemeral: true
                });
            }

            const embed = new EmbedBuilder()
                .setColor(0x8E44AD)
                .setTitle(`HISTORIQUE — ${cible.tag}`)
                .setTimestamp();

            historique.forEach((s, i) => {
                embed.addFields({
                    name: `${i + 1}. ${s.type.toUpperCase()} — <t:${Math.floor(new Date(s.date).getTime() / 1000)}:R>`,
                    value: `Raison : ${s.raison}\nPar : ${s.modérateurTag}`,
                    inline: false
                });
            });

            await interaction.reply({ embeds: [embed], ephemeral: true });
        }
    }
};
