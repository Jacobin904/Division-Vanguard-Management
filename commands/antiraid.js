'use strict';

const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

const fs = require('fs');
const path = require('path');

const FICHIER_BDD = path.join(__dirname, '..', 'data', 'database.json');

function chargerBDD() {
    try {
        const dossier = path.dirname(FICHIER_BDD);
        if (!fs.existsSync(dossier)) fs.mkdirSync(dossier, { recursive: true });
        if (!fs.existsSync(FICHIER_BDD)) {
            const defaut = { antiraid: { actif: true, detection: { maxJoins: 10, periode: 30000 }, comptesRecents: { actif: true, ageMin: 86400000, action: 'kick' }, lockdown: { actif: false, salonsVerrouilles: [] } } };
            fs.writeFileSync(FICHIER_BDD, JSON.stringify(defaut, null, 2));
            return defaut;
        }
        return JSON.parse(fs.readFileSync(FICHIER_BDD, 'utf8'));
    } catch {
        return { antiraid: { actif: true } };
    }
}

function sauvegarderBDD(donnees) {
    try {
        const dossier = path.dirname(FICHIER_BDD);
        if (!fs.existsSync(dossier)) fs.mkdirSync(dossier, { recursive: true });
        fs.writeFileSync(FICHIER_BDD, JSON.stringify(donnees, null, 2));
    } catch (erreur) {
        console.error('[ANTIRAID] Erreur :', erreur.message);
    }
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('antiraid')
        .setDescription('Configurer l\'Anti-Raid (Admin uniquement)')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .setDMPermission(false)
        .addSubcommand(sub => sub.setName('statut').setDescription('Afficher le statut'))
        .addSubcommand(sub => sub.setName('activer').setDescription('Activer'))
        .addSubcommand(sub => sub.setName('desactiver').setDescription('Désactiver'))
        .addSubcommand(sub =>
            sub.setName('config')
                .setDescription('Configurer la détection')
                .addIntegerOption(opt => opt.setName('maxjoins').setDescription('Joins max').setRequired(false))
                .addIntegerOption(opt => opt.setName('periode').setDescription('Période en secondes').setRequired(false))
        ),

    async execute(interaction) {
        const sous = interaction.options.getSubcommand();
        const donnees = chargerBDD();

        if (sous === 'statut') {
            const embed = new EmbedBuilder()
                .setColor(donnees.antiraid.actif ? 0x2E7D32 : 0xE74C3C)
                .setTitle('CONFIGURATION ANTI-RAID')
                .addFields(
                    { name: 'Statut', value: donnees.antiraid.actif ? 'Actif' : 'Inactif', inline: true },
                    { name: 'Détection', value: `${donnees.antiraid.detection?.maxJoins || 10} joins / ${(donnees.antiraid.detection?.periode || 30000) / 1000}s`, inline: true },
                    { name: 'Comptes récents', value: donnees.antiraid.comptesRecents?.actif ? `${(donnees.antiraid.comptesRecents?.ageMin || 86400000) / 3600000}h min` : 'Inactif', inline: true }
                )
                .setTimestamp();
            return interaction.reply({ embeds: [embed] });
        }

        if (sous === 'activer') {
            donnees.antiraid.actif = true;
            sauvegarderBDD(donnees);
            return interaction.reply({ content: '[SUCCÈS] Anti-Raid activé.' });
        }

        if (sous === 'desactiver') {
            donnees.antiraid.actif = false;
            sauvegarderBDD(donnees);
            return interaction.reply({ content: '[SUCCÈS] Anti-Raid désactivé.' });
        }

        if (sous === 'config') {
            const maxJoins = interaction.options.getInteger('maxjoins');
            const periode = interaction.options.getInteger('periode');
            if (!donnees.antiraid.detection) donnees.antiraid.detection = { maxJoins: 10, periode: 30000 };
            if (maxJoins) donnees.antiraid.detection.maxJoins = maxJoins;
            if (periode) donnees.antiraid.detection.periode = periode * 1000;
            sauvegarderBDD(donnees);
            return interaction.reply({ content: '[SUCCÈS] Configuration mise à jour.' });
        }
    }
};
