import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { DataManager } from '../../utils/dataManager.js';
import { createEmbed, createWarnEmbed } from '../../utils/embedBuilder.js';
import { hasModPermission } from '../../utils/permissions.js';

export const data = new SlashCommandBuilder()
  .setName('uyarılar')
  .setDescription('Bir kullanıcının uyarılarını gösterir')
  .addUserOption(option =>
    option
      .setName('kullanıcı')
      .setDescription('Uyarıları görüntülenecek kullanıcı')
      .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

export async function execute(interaction) {
  if (!hasModPermission(interaction.member)) {
    const embed = createEmbed('error', 'Yetki Hatası', 'Bu komutu kullanmak için yeterli yetkiniz yok.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const target = interaction.options.getUser('kullanıcı');
  const warnings = DataManager.getWarnings(interaction.guild.id, target.id);

  if (warnings.length === 0) {
    const embed = createEmbed('info', 'Uyarı Yok', `${target.tag} kullanıcısının hiç uyarısı yok.`);
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const embed = createWarnEmbed(warnings, target);
  await interaction.reply({ embeds: [embed], ephemeral: true });
}
