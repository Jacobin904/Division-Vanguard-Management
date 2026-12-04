'use strict';

const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require('discord.js');

const fs = require('fs');
const path = require('path');

const CATEGORIE_TICKETS = '1502321956815609896';
const ROLES_STAFF = [
    '1502329914224017710',
    '1502321921113460827',
    '1502321894462980257',
    '1502321920652345484'
];

const FICHIER_TICKETS = path.join(__dirname, '..', 'data', 'tickets.json');

function chargerTickets() {
    try {
        const dossier = path.dirname(FICHIER_TICKETS);
        if (!fs.existsSync(dossier)) fs.mkdirSync(dossier, { recursive: true });
        if (!fs.existsSync(FICHIER_TICKETS)) {
            fs.writeFileSync(FICHIER_TICKETS, JSON.stringify({ tickets: {}, compteur: 0 }, null, 2));
            return { tickets: {}, compteur: 0 };
        }
        return JSON.parse(fs.readFileSync(FICHIER_TICKETS, 'utf8'));
    } catch (erreur) {
        return { tickets: {}, compteur: 0 };
    }
}

function sauvegarderTickets(donnees) {
    try {
        const dossier = path.dirname(FICHIER_TICKETS);
        if (!fs.existsSync(dossier)) fs.mkdirSync(dossier, { recursive: true });
        fs.writeFileSync(FICHIER_TICKETS, JSON.stringify(donnees, null, 2));
    } catch (erreur) {
        console.error('[TICKET] Erreur sauvegarde :', erreur.message);
    }
}

function estStaff(membre) {
    return membre?.roles?.cache?.some(r => ROLES_STAFF.includes(r.id)) ?? false;
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ticket')
        .setDescription('Système de gestion des tickets')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .setDMPermission(false)
        .addSubcommand(sub =>
            sub.setName('creer')
                .setDescription('Créer un nouveau ticket')
                .addStringOption(opt =>
                    opt.setName('type')
                        .setDescription('Type de ticket')
                        .setRequired(true)
                        .addChoices(
                            { name: 'Support', value: 'Support' },
                            { name: 'Rendez-vous', value: 'Rendez-vous' },
                            { name: 'Signalement', value: 'Signalement' },
                            { name: 'Question', value: 'Question' },
                            { name: 'Autre', value: 'Autre' }
                        )
                )
                .addStringOption(opt =>
                    opt.setName('raison')
                        .setDescription('Raison du ticket')
                        .setRequired(false)
                )
        )
        .addSubcommand(sub =>
            sub.setName('fermer')
                .setDescription('Fermer le ticket actuel')
        )
        .addSubcommand(sub =>
            sub.setName('statut')
                .setDescription('Voir le statut de vos tickets')
        )
        .addSubcommand(sub =>
            sub.setName('transferer')
                .setDescription('Transférer le ticket à un autre membre du staff')
                .addUserOption(opt =>
                    opt.setName('membre')
                        .setDescription('Membre du staff à qui transférer')
                        .setRequired(true)
                )
        ),

    async execute(interaction) {
        const sousCommande = interaction.options.getSubcommand();

        if (sousCommande === 'creer') {
            await interaction.deferReply({ ephemeral: true });

            const guild = interaction.guild;
            const donnees = chargerTickets();

            const ticketExistant = Object.values(donnees.tickets).find(
                t => t.utilisateurId === interaction.user.id && t.statut === 'ouvert'
            );

            if (ticketExistant) {
                const salonExistant = guild.channels.cache.get(ticketExistant.salonId);
                if (salonExistant) {
                    return interaction.editReply({
                        content: `[INFORMATION] Vous avez déjà un ticket ouvert : ${salonExistant}.`
                    });
                }
                delete donnees.tickets[ticketExistant.id];
                sauvegarderTickets(donnees);
            }

            donnees.compteur++;
            const numeroTicket = donnees.compteur;
            const idTicket = `T${numeroTicket.toString().padStart(4, '0')}`;
            const type = interaction.options.getString('type');
            const raison = interaction.options.getString('raison') || 'Aucune raison fournie';

            try {
                const nomSalon = `ticket-${idTicket.toLowerCase()}-${interaction.user.username}`.substring(0, 100);

                const salon = await guild.channels.create({
                    name: nomSalon,
                    type: ChannelType.GuildText,
                    parent: CATEGORIE_TICKETS,
                    topic: `Ticket ${idTicket} | Type : ${type} | Utilisateur : ${interaction.user.tag}`,
                    permissionOverwrites: [
                        { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                        {
                            id: interaction.user.id,
                            allow: [
                                PermissionFlagsBits.ViewChannel,
                                PermissionFlagsBits.SendMessages,
                                PermissionFlagsBits.ReadMessageHistory,
                                PermissionFlagsBits.AttachFiles
                            ]
                        },
                        ...ROLES_STAFF.map(roleId => ({
                            id: roleId,
                            allow: [
                                PermissionFlagsBits.ViewChannel,
                                PermissionFlagsBits.SendMessages,
                                PermissionFlagsBits.ReadMessageHistory,
                                PermissionFlagsBits.ManageMessages
                            ]
                        }))
                    ]
                });

                donnees.tickets[idTicket] = {
                    id: idTicket,
                    salonId: salon.id,
                    utilisateurId: interaction.user.id,
                    utilisateurTag: interaction.user.tag,
                    type,
                    raison,
                    statut: 'ouvert',
                    prisEnChargePar: null,
                    dateCreation: new Date().toISOString()
                };
                sauvegarderTickets(donnees);

                const embed = new EmbedBuilder()
                    .setColor(0x3498DB)
                    .setTitle(`TICKET ${idTicket}`)
                    .setDescription(`Bienvenue ${interaction.user}, votre ticket a été créé.`)
                    .addFields(
                        { name: 'Type', value: type, inline: true },
                        { name: 'Statut', value: 'En attente', inline: true },
                        { name: 'Raison', value: raison, inline: false }
                    )
                    .setFooter({ text: 'Division Vanguard — Système de tickets' })
                    .setTimestamp();

                const boutons = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('ticket_prendre').setLabel('Prendre en charge').setStyle(ButtonStyle.Success),
                    new ButtonBuilder().setCustomId('ticket_fermer').setLabel('Fermer').setStyle(ButtonStyle.Danger)
                );

                await salon.send({
                    content: `${interaction.user} | <@&${ROLES_STAFF[0]}>`,
                    embeds: [embed],
                    components: [boutons]
                });

                await interaction.editReply({
                    content: `[SUCCÈS] Ticket ${idTicket} créé : ${salon}`
                });

            } catch (erreur) {
                console.error('[TICKET] Erreur création :', erreur.message);
                await interaction.editReply({
                    content: '[ERREUR] Impossible de créer le ticket.'
                });
            }
        }

        else if (sousCommande === 'fermer') {
            await interaction.deferReply({ ephemeral: true });

            if (!estStaff(interaction.member)) {
                return interaction.editReply({
                    content: '[ERREUR] Réservé au staff.'
                });
            }

            const donnees = chargerTickets();
            const ticket = Object.values(donnees.tickets).find(t => t.salonId === interaction.channel.id);

            if (!ticket) {
                return interaction.editReply({
                    content: '[ERREUR] Ce salon n\'est pas un ticket valide.'
                });
            }

            ticket.statut = 'ferme';
            ticket.dateFermeture = new Date().toISOString();
            ticket.fermePar = interaction.user.id;
            sauvegarderTickets(donnees);

            const embed = new EmbedBuilder()
                .setColor(0xE74C3C)
                .setTitle('TICKET FERMÉ')
                .setDescription(`Ticket fermé par ${interaction.user}.`)
                .setTimestamp();

            await interaction.channel.send({ embeds: [embed] });
            await interaction.editReply({
                content: `[SUCCÈS] Ticket ${ticket.id} fermé. Suppression dans 10 secondes.`
            });

            setTimeout(async () => {
                try {
                    const salon = interaction.guild.channels.cache.get(ticket.salonId);
                    if (salon) await salon.delete();
                } catch (e) {}
            }, 10000);
        }

        else if (sousCommande === 'statut') {
            const donnees = chargerTickets();
            const ticketsUtilisateur = Object.values(donnees.tickets).filter(
                t => t.utilisateurId === interaction.user.id
            );

            if (ticketsUtilisateur.length === 0) {
                return interaction.reply({
                    content: '[INFORMATION] Vous n\'avez aucun ticket.',
                    ephemeral: true
                });
            }

            const embed = new EmbedBuilder()
                .setColor(0x3498DB)
                .setTitle('VOS TICKETS')
                .setTimestamp();

            ticketsUtilisateur.forEach(ticket => {
                const statut = ticket.statut === 'ouvert' ? 'Ouvert' : 'Fermé';
                const salon = interaction.guild.channels.cache.get(ticket.salonId);
                embed.addFields({
                    name: `${ticket.id} — ${ticket.type}`,
                    value: `Statut : ${statut}\nSalon : ${salon || 'Supprimé'}\nCréé : <t:${Math.floor(new Date(ticket.dateCreation).getTime() / 1000)}:R>`,
                    inline: false
                });
            });

            await interaction.reply({ embeds: [embed], ephemeral: true });
        }

        else if (sousCommande === 'transferer') {
            await interaction.deferReply({ ephemeral: true });

            if (!estStaff(interaction.member)) {
                return interaction.editReply({ content: '[ERREUR] Réservé au staff.' });
            }

            const cible = interaction.options.getUser('membre');
            const donnees = chargerTickets();
            const ticket = Object.values(donnees.tickets).find(t => t.salonId === interaction.channel.id);

            if (!ticket) {
                return interaction.editReply({ content: '[ERREUR] Ce salon n\'est pas un ticket valide.' });
            }

            const membreCible = interaction.guild.members.cache.get(cible.id);
            if (!estStaff(membreCible)) {
                return interaction.editReply({ content: '[ERREUR] Le membre cible doit être du staff.' });
            }

            ticket.prisEnChargePar = cible.id;
            sauvegarderTickets(donnees);

            const embed = new EmbedBuilder()
                .setColor(0xF39C12)
                .setTitle('TICKET TRANSFÉRÉ')
                .setDescription(`Ticket transféré à ${cible} par ${interaction.user}.`)
                .setTimestamp();

            await interaction.channel.send({ embeds: [embed] });
            await interaction.editReply({ content: `[SUCCÈS] Ticket transféré à ${cible.tag}.` });
        }
    }
};
