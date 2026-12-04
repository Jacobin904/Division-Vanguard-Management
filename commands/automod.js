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
            const defaut = { automod: { actif: true, spam: { actif: true, maxMessages: 5, periode: 5000, action: 'mute', dureeMute: 60 }, liens: { actif: true, whitelist: ['discord.gg/division-vanguard'], action: 'delete' }, motsInterdits: { actif: true, mots: [], action: 'delete' } } };
            fs.writeFileSync(FICHIER_BDD, JSON.stringify(defaut, null, 2));
            return defaut;
        }
        return JSON.parse(fs.readFileSync(FICHIER_BDD, 'utf8'));
    } catch {
        return { automod: { actif: true } };
    }
}

function sauvegarderBDD(donnees) {
    try {
        const dossier = path.dirname(FICHIER_BDD);
        if (!fs.existsSync(dossier)) fs.mkdirSync(dossier, { recursive: true });
        fs.writeFileSync(FICHIER_BDD, JSON.stringify(donnees, null, 2));
    } catch (erreur) {
        console.error('[AUTOMOD] Erreur :', erreur.message);
    }
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('automod')
        .setDescription('Configurer l\'AutoMod (Admin uniquement)')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .setDMPermission(false)
        .addSubcommand(sub => sub.setName('statut').setDescription('Afficher le statut'))
        .addSubcommand(sub => sub.setName('activer').setDescription('Activer l\'AutoMod'))
        .addSubcommand(sub => sub.setName('desactiver').setDescription('Désactiver l\'AutoMod'))
        .addSubcommand(sub =>
            sub.setName('spam')
                .setDescription('Configurer le spam')
                .addBooleanOption(opt => opt.setName('actif').setDescription('Activer/désactiver').setRequired(true))
                .addIntegerOption(opt => opt.setName('max').setDescription('Messages max').setRequired(false))
        )
        .addSubcommand(sub =>
            sub.setName('mots')
                .setDescription('Gérer les mots interdits')
                .addStringOption(opt =>
                    opt.setName('action')
                        .setDescription('Action')
                        .setRequired(true)
                        .addChoices(
                            { name: 'Ajouter', value: 'ajouter' },
                            { name: 'Retirer', value: 'retirer' },
                            { name: 'Lister', value: 'lister' }
                        )
                )
                .addStringOption(opt => opt.setName('mot').setDescription('Mot').setRequired(false))
        ),

    async execute(interaction) {
        const sous = interaction.options.getSubcommand();
        const donnees = chargerBDD();

        if (sous === 'statut') {
            const embed = new EmbedBuilder()
                .setColor(donnees.automod.actif ? 0x2E7D32 : 0xE74C3C)
                .setTitle('CONFIGURATION AUTOMOD')
                .addFields(
                    { name: 'Statut global', value: donnees.automod.actif ? 'Actif' : 'Inactif', inline: true },
                    { name: 'Spam', value: donnees.automod.spam?.actif ? 'Actif' : 'Inactif', inline: true },
                    { name: 'Liens', value: donnees.automod.liens?.actif ? 'Actif' : 'Inactif', inline: true },
                    { name: 'Mots interdits', value: `${donnees.automod.motsInterdits?.mots?.length || 0} mots`, inline: true }
                )
                .setTimestamp();
            return interaction.reply({ embeds: [embed] });
        }

        if (sous === 'activer') {
            donnees.automod.actif = true;
            sauvegarderBDD(donnees);
            return interaction.reply({ content: '[SUCCÈS] AutoMod activé.' });
        }

        if (sous === 'desactiver') {
            donnees.automod.actif = false;
            sauvegarderBDD(donnees);
            return interaction.reply({ content: '[SUCCÈS] AutoMod désactivé.' });
        }

        if (sous === 'spam') {
            const actif = interaction.options.getBoolean('actif');
            const max = interaction.options.getInteger('max');
            if (!donnees.automod.spam) donnees.automod.spam = { actif: true, maxMessages: 5, periode: 5000, action: 'mute', dureeMute: 60 };
            donnees.automod.spam.actif = actif;
            if (max) donnees.automod.spam.maxMessages = max;
            sauvegarderBDD(donnees);
            return interaction.reply({ content: '[SUCCÈS] Configuration spam mise à jour.' });
        }

        if (sous === 'mots') {
            const action = interaction.options.getString('action');
            const mot = interaction.options.getString('mot');
            if (!donnees.automod.motsInterdits) donnees.automod.motsInterdits = { actif: true, mots: [], action: 'delete' };

            if (action === 'ajouter' && mot) {
                if (!donnees.automod.motsInterdits.mots.includes(mot)) {
                    donnees.automod.motsInterdits.mots.push(mot);
                    sauvegarderBDD(donnees);
                    return interaction.reply({ content: `[SUCCÈS] Mot "${mot}" ajouté.` });
                }
                return interaction.reply({ content: '[ERREUR] Mot déjà présent.' });
            }

            if (action === 'retirer' && mot) {
                const idx = donnees.automod.motsInterdits.mots.indexOf(mot);
                if (idx > -1) {
                    donnees.automod.motsInterdits.mots.splice(idx, 1);
                    sauvegarderBDD(donnees);
                    return interaction.reply({ content: `[SUCCÈS] Mot "${mot}" retiré.` });
                }
                return interaction.reply({ content: '[ERREUR] Mot non trouvé.' });
            }

            if (action === 'lister') {
                const liste = donnees.automod.motsInterdits.mots.length > 0
                    ? donnees.automod.motsInterdits.mots.join(', ')
                    : 'Aucun mot interdit';
                return interaction.reply({ content: `[LISTE] ${liste}` });
            }
        }
    }
};
