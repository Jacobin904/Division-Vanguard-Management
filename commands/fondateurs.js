'use strict';

const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

const ID_ROLE_FONDATION = '1502329914224017710';
const FONDATEURS = [
    { id: '1281784488854159421', nom: 'jacobin904' },
    { id: '1416237976043786323', nom: 'Bibibopm' },
    { id: '1413301937067003914', nom: 'Felix' }
];

module.exports = {
    data: new SlashCommandBuilder()
        .setName('fondateurs')
        .setDescription('Vérifier et attribuer le rôle Fondation (Admin uniquement)')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .setDMPermission(false),

    async execute(interaction) {
        await interaction.reply({
            content: '[EN COURS] Vérification des fondateurs...'
        });

        const guild = interaction.guild;
        const role = guild.roles.cache.get(ID_ROLE_FONDATION);

        if (!role) {
            return interaction.editReply({
                content: '[ERREUR] Rôle Fondation introuvable.'
            });
        }

        const resultats = [];
        let attribues = 0, dejaPossede = 0, erreurs = 0;

        for (const fondateur of FONDATEURS) {
            try {
                const membre = await guild.members.fetch(fondateur.id).catch(() => null);

                if (!membre) {
                    resultats.push(`**${fondateur.nom}** — INTROUVABLE`);
                    erreurs++;
                    continue;
                }

                if (membre.roles.cache.has(ID_ROLE_FONDATION)) {
                    resultats.push(`**${membre.user.username}** — DÉJÀ POSSEDE`);
                    dejaPossede++;
                } else {
                    await membre.roles.add(role, `Attribution par ${interaction.user.username}`);
                    resultats.push(`**${membre.user.username}** — ATTRIBUÉ`);
                    attribues++;
                }
            } catch (erreur) {
                resultats.push(`**${fondateur.nom}** — ERREUR : ${erreur.message}`);
                erreurs++;
            }
        }

        const embed = new EmbedBuilder()
            .setColor(0x4B0000)
            .setTitle('VÉRIFICATION DES FONDATEURS')
            .setDescription(`Attribués : ${attribues}\nDéjà possédés : ${dejaPossede}\nErreurs : ${erreurs}`)
            .addFields({ name: 'Détails', value: resultats.join('\n'), inline: false })
            .setTimestamp();

        await interaction.editReply({
            content: '[SUCCÈS] Vérification terminée.',
            embeds: [embed]
        });
    }
};
