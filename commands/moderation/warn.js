import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { DataManager } from '../../utils/dataManager.js';
import { createEmbed } from '../../utils/embedBuilder.js';
import { sendLog } from '../../utils/logger.js';
import { hasModPermission, canModerate } from '../../utils/permissions.js';

export const data = new SlashCommandBuilder()
  .setName('uyar')
  .setDescription('Bir kullanıcıyı uyarır')
  .addUserOption(option =>
    option
      .setName('kullanıcı')
      .setDescription('Uyarılacak kullanıcı')
      .setRequired(true)
  )
  .addStringOption(option =>
    option
      .setName('sebep')
      .setDescription('Uyarı sebebi')
      .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

export async function execute(interaction) {
  if (!hasModPermission(interaction.member)) {
    const embed = createEmbed('error', 'Yetki Hatası', 'Bu komutu kullanmak için yeterli yetkiniz yok.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const target = interaction.options.getUser('kullanıcı');
  const reason = interaction.options.getString('sebep');

  const targetMember = await interaction.guild.members.fetch(target.id).catch(() => null);

  if (!targetMember) {
    const embed = createEmbed('error', 'Hata', 'Kullanıcı bulunamadı.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (target.id === interaction.user.id) {
    const embed = createEmbed('error', 'Hata', 'Kendinizi uyaramazsınız.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (target.bot) {
    const embed = createEmbed('error', 'Hata', 'Botları uyaramazsınız.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (!canModerate(interaction.member, targetMember)) {
    const embed = createEmbed('error', 'Hata', 'Bu kullanıcıyı uyaramazsınız.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const warnings = DataManager.addWarning(
    interaction.guild.id,
    target.id,
    interaction.user.id,
    reason
  );

  await sendLog(
    interaction.guild,
    'Uyarı',
    interaction.user,
    target,
    reason,
    { warnings: warnings.length }
  );

  const dmEmbed = createEmbed(
    'warning',
    `${interaction.guild.name} - Uyarı`,
    `**Sebep:** ${reason}\n**Toplam Uyarı:** ${warnings.length}`
  );

  await target.send({ embeds: [dmEmbed] }).catch(() => {});

  const embed = createEmbed(
    'success',
    'Uyarı Verildi',
    `${target.tag} kullanıcısı uyarıldı.\n**Toplam Uyarı:** ${warnings.length}`
  );

  await interaction.reply({ embeds: [embed] });
}
