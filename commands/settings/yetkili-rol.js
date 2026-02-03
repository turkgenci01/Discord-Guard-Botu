import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { DataManager } from '../../utils/dataManager.js';
import { createEmbed } from '../../utils/embedBuilder.js';

export const data = new SlashCommandBuilder()
  .setName('yetkili-rol')
  .setDescription('Moderasyon yetkili rolünü ekler veya kaldırır')
  .addSubcommand(subcommand =>
    subcommand
      .setName('ekle')
      .setDescription('Yetkili rol ekler')
      .addRoleOption(option =>
        option
          .setName('rol')
          .setDescription('Eklenecek rol')
          .setRequired(true)
      )
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('kaldır')
      .setDescription('Yetkili rol kaldırır')
      .addRoleOption(option =>
        option
          .setName('rol')
          .setDescription('Kaldırılacak rol')
          .setRequired(true)
      )
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('liste')
      .setDescription('Yetkili rolleri listeler')
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

export async function execute(interaction) {
  if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
    const embed = createEmbed('error', 'Yetki Hatası', 'Bu komutu sadece yöneticiler kullanabilir.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const subcommand = interaction.options.getSubcommand();
  const data = DataManager.loadGuildData(interaction.guild.id);

  if (!data.modRoles) {
    data.modRoles = [];
  }

  if (subcommand === 'ekle') {
    const role = interaction.options.getRole('rol');

    if (data.modRoles.includes(role.id)) {
      const embed = createEmbed('error', 'Hata', 'Bu rol zaten yetkili roller arasında.');
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    data.modRoles.push(role.id);
    DataManager.saveGuildData(interaction.guild.id, data);

    const embed = createEmbed(
      'success',
      'Yetkili Rol Eklendi',
      `${role} rolü moderasyon yetkilileri arasına eklendi.`
    );

    await interaction.reply({ embeds: [embed] });
  } else if (subcommand === 'kaldır') {
    const role = interaction.options.getRole('rol');

    if (!data.modRoles.includes(role.id)) {
      const embed = createEmbed('error', 'Hata', 'Bu rol yetkili roller arasında değil.');
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    data.modRoles = data.modRoles.filter(id => id !== role.id);
    DataManager.saveGuildData(interaction.guild.id, data);

    const embed = createEmbed(
      'success',
      'Yetkili Rol Kaldırıldı',
      `${role} rolü moderasyon yetkilileri arasından kaldırıldı.`
    );

    await interaction.reply({ embeds: [embed] });
  } else if (subcommand === 'liste') {
    if (data.modRoles.length === 0) {
      const embed = createEmbed('info', 'Yetkili Roller', 'Henüz yetkili rol eklenmemiş.');
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const roles = data.modRoles
      .map(id => interaction.guild.roles.cache.get(id))
      .filter(role => role)
      .map(role => `• ${role}`)
      .join('\n');

    const embed = createEmbed('info', 'Yetkili Roller', roles || 'Henüz yetkili rol eklenmemiş.');
    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
}
