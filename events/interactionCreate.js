'use strict';

const { Events, Collection } = require('discord.js');

const cooldowns = new Collection();

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction, client) {
        // ====================================================================
        // GESTION DES COMMANDES SLASH
        // ====================================================================
        if (interaction.isChatInputCommand()) {
            const command = client.commands.get(interaction.commandName);

            if (!command) {
                console.warn(`[INTERACTION] Commande inconnue : ${interaction.commandName}`);
                return;
            }

            if (command.cooldown) {
                const cleCooldown = `${interaction.commandName}-${interaction.user.id}`;
                const maintenant = Date.now();

                if (cooldowns.has(cleCooldown)) {
                    const expiration = cooldowns.get(cleCooldown);
                    if (maintenant < expiration) {
                        const tempsRestant = ((expiration - maintenant) / 1000).toFixed(1);
                        try {
                            const message = `[ATTENTE] Veuillez patienter ${tempsRestant} seconde(s) avant de réutiliser cette commande.`;
                            if (interaction.replied || interaction.deferred) {
                                await interaction.followUp({ content: message, ephemeral: true });
                            } else {
                                await interaction.reply({ content: message, ephemeral: true });
                            }
                        } catch (erreur) {
                            if (erreur.code !== 10062) {
                                console.error('[INTERACTION] Erreur cooldown :', erreur.message);
                            }
                        }
                        return;
                    }
                }

                cooldowns.set(cleCooldown, maintenant + (command.cooldown * 1000));
                setTimeout(() => cooldowns.delete(cleCooldown), command.cooldown * 1000);
            }

            try {
                await command.execute(interaction, client);
            } catch (erreur) {
                console.error(`[INTERACTION] Erreur commande ${interaction.commandName} :`, erreur.message);

                try {
                    if (erreur.code === 10062) {
                        console.log('[INTERACTION] Interaction expirée, aucune réponse possible.');
                        return;
                    }

                    const messageErreur = '[ERREUR] Une erreur est survenue lors de l\'exécution de cette commande.';
                    if (interaction.replied || interaction.deferred) {
                        await interaction.followUp({ content: messageErreur, ephemeral: true });
                    } else {
                        await interaction.reply({ content: messageErreur, ephemeral: true });
                    }
                } catch (replyError) {
                    if (replyError.code !== 10062) {
                        console.error('[INTERACTION] Erreur lors de la réponse d\'erreur :', replyError.message);
                    }
                }
            }
            return;
        }

        // ====================================================================
        // GESTION DES BOUTONS
        // ====================================================================
        if (interaction.isButton()) {
            const customId = interaction.customId;

            try {
                // Boutons CIRFA (tickets de formation)
                if (customId === 'cirfa_ouvrir_ticket' || customId === 'cirfa_fermer_ticket') {
                    const cirfaCommand = client.commands.get('cirfa');
                    if (cirfaCommand && typeof cirfaCommand.handleButton === 'function') {
                        await cirfaCommand.handleButton(interaction, client);
                    } else {
                        console.error('[INTERACTION] Commande CIRFA introuvable ou handleButton manquant');
                        await interaction.reply({
                            content: '[ERREUR] Le système de tickets CIRFA n\'est pas disponible.',
                            ephemeral: true
                        });
                    }
                    return;
                }

                // Boutons de tickets généraux
                if (customId.startsWith('ticket_')) {
                    const ticketCommand = client.commands.get('ticket');
                    if (ticketCommand && typeof ticketCommand.handleButton === 'function') {
                        await ticketCommand.handleButton(interaction, client);
                    } else {
                        await interaction.reply({
                            content: '[ERREUR] Le système de tickets n\'est pas disponible.',
                            ephemeral: true
                        });
                    }
                    return;
                }

                // Boutons de règlements
                if (customId.startsWith('reglement_chapitre_')) {
                    const chapitre = customId.replace('reglement_chapitre_', '');
                    const messageCommand = client.commands.get('message');

                    if (messageCommand) {
                        let embedChapitre = null;
                        switch (chapitre) {
                            case '1':
                                if (typeof messageCommand.creerEmbedChapitre1 === 'function') embedChapitre = messageCommand.creerEmbedChapitre1();
                                break;
                            case '2':
                                if (typeof messageCommand.creerEmbedChapitre2 === 'function') embedChapitre = messageCommand.creerEmbedChapitre2();
                                break;
                            case '3':
                                if (typeof messageCommand.creerEmbedChapitre3 === 'function') embedChapitre = messageCommand.creerEmbedChapitre3();
                                break;
                            case '4':
                                if (typeof messageCommand.creerEmbedChapitre4 === 'function') embedChapitre = messageCommand.creerEmbedChapitre4();
                                break;
                            case '5':
                                if (typeof messageCommand.creerEmbedChapitre5 === 'function') embedChapitre = messageCommand.creerEmbedChapitre5();
                                break;
                        }

                        if (embedChapitre) {
                            await interaction.reply({ embeds: [embedChapitre], ephemeral: true });
                        } else {
                            await interaction.reply({
                                content: '[ERREUR] Chapitre non trouvé.',
                                ephemeral: true
                            });
                        }
                    }
                    return;
                }

                console.warn(`[INTERACTION] Bouton inconnu : ${customId}`);

            } catch (erreur) {
                console.error(`[INTERACTION] Erreur bouton ${customId} :`, erreur.message);

                try {
                    if (erreur.code === 10062) return;

                    if (interaction.replied || interaction.deferred) {
                        await interaction.followUp({
                            content: '[ERREUR] Une erreur est survenue.',
                            ephemeral: true
                        });
                    } else {
                        await interaction.reply({
                            content: '[ERREUR] Une erreur est survenue.',
                            ephemeral: true
                        });
                    }
                } catch (replyError) {
                    if (replyError.code !== 10062) {
                        console.error('[INTERACTION] Erreur réponse bouton :', replyError.message);
                    }
                }
            }
            return;
        }

        // ====================================================================
        // GESTION DES MENUS DE SÉLECTION D'UTILISATEUR (NOUVEAU)
        // ====================================================================
        if (interaction.isUserSelectMenu()) {
            const customId = interaction.customId;

            try {
                // Menu de consultation CIRFA
                if (customId === 'cirfa_consulter_membre') {
                    const cirfaCommand = client.commands.get('cirfa');
                    if (cirfaCommand && typeof cirfaCommand.handleUserSelectMenu === 'function') {
                        await cirfaCommand.handleUserSelectMenu(interaction, client);
                    } else {
                        console.error('[INTERACTION] Commande CIRFA introuvable ou handleUserSelectMenu manquant');
                        await interaction.reply({
                            content: '[ERREUR] Le système de consultation CIRFA n\'est pas disponible.',
                            ephemeral: true
                        });
                    }
                    return;
                }

                console.warn(`[INTERACTION] Menu utilisateur inconnu : ${customId}`);

            } catch (erreur) {
                console.error(`[INTERACTION] Erreur menu utilisateur ${customId} :`, erreur.message);

                try {
                    if (erreur.code === 10062) return;

                    if (interaction.replied || interaction.deferred) {
                        await interaction.followUp({
                            content: '[ERREUR] Une erreur est survenue.',
                            ephemeral: true
                        });
                    } else {
                        await interaction.reply({
                            content: '[ERREUR] Une erreur est survenue.',
                            ephemeral: true
                        });
                    }
                } catch (replyError) {
                    if (replyError.code !== 10062) {
                        console.error('[INTERACTION] Erreur réponse menu utilisateur :', replyError.message);
                    }
                }
            }
            return;
        }

        // ====================================================================
        // GESTION DES MENUS DE SÉLECTION (STRING)
        // ====================================================================
        if (interaction.isStringSelectMenu()) {
            try {
                const customId = interaction.customId;

                if (customId.startsWith('ticket_')) {
                    const ticketCommand = client.commands.get('ticket');
                    if (ticketCommand && typeof ticketCommand.handleSelectMenu === 'function') {
                        await ticketCommand.handleSelectMenu(interaction, client);
                    }
                    return;
                }

                console.warn(`[INTERACTION] Menu inconnu : ${customId}`);

            } catch (erreur) {
                console.error(`[INTERACTION] Erreur menu :`, erreur.message);

                try {
                    if (erreur.code === 10062) return;

                    if (interaction.replied || interaction.deferred) {
                        await interaction.followUp({
                            content: '[ERREUR] Une erreur est survenue.',
                            ephemeral: true
                        });
                    } else {
                        await interaction.reply({
                            content: '[ERREUR] Une erreur est survenue.',
                            ephemeral: true
                        });
                    }
                } catch (replyError) {
                    if (replyError.code !== 10062) {
                        console.error('[INTERACTION] Erreur réponse menu :', replyError.message);
                    }
                }
            }
            return;
        }

        // ====================================================================
        // GESTION DES MODALS
        // ====================================================================
        if (interaction.isModalSubmit()) {
            const customId = interaction.customId;

            try {
                if (customId.startsWith('ticket_')) {
                    const ticketCommand = client.commands.get('ticket');
                    if (ticketCommand && typeof ticketCommand.handleModal === 'function') {
                        await ticketCommand.handleModal(interaction, client);
                    }
                    return;
                }

                console.warn(`[INTERACTION] Modal inconnu : ${customId}`);

            } catch (erreur) {
                console.error(`[INTERACTION] Erreur modal ${customId} :`, erreur.message);

                try {
                    if (erreur.code === 10062) return;

                    if (interaction.replied || interaction.deferred) {
                        await interaction.followUp({
                            content: '[ERREUR] Une erreur est survenue.',
                            ephemeral: true
                        });
                    } else {
                        await interaction.reply({
                            content: '[ERREUR] Une erreur est survenue.',
                            ephemeral: true
                        });
                    }
                } catch (replyError) {
                    if (replyError.code !== 10062) {
                        console.error('[INTERACTION] Erreur réponse modal :', replyError.message);
                    }
                }
            }
            return;
        }
    }
};
