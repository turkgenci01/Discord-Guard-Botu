import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { DataManager } from '../../utils/dataManager.js';
import { createEmbed } from '../../utils/embedBuilder.js';
import { sendLog } from '../../utils/logger.js';
import { hasModPermission, canModerate } from '../../utils/permissions.js';

export const data = new SlashCommandBuilder()
  .setName('kick')
  .setDescription('Bir kullanıcıyı sunucudan atar')
  .addUserOption(option =>
    option
      .setName('kullanıcı')
      .setDescription('Atılacak kullanıcı')
      .setRequired(true)
  )
  .addStringOption(option =>
    option
      .setName('sebep')
      .setDescription('Atılma sebebi')
      .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers);

export async function execute(interaction) {
  if (!hasModPermission(interaction.member)) {
    const embed = createEmbed('error', 'Yetki Hatası', 'Bu komutu kullanmak için yeterli yetkiniz yok.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (!DataManager.isFeatureEnabled(interaction.guild.id, 'dangerousProtection')) {
    const limitCheck = DataManager.checkLimit(interaction.guild.id, 'kicks');

    if (!limitCheck.withinLimit) {
      const embed = createEmbed(
        'error',
        'Limit Aşıldı',
        `Saatlik kick limiti aşıldı. (${limitCheck.current}/${limitCheck.limit})\nGüvenlik için işlem durduruldu.`
      );
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }
  }

  const target = interaction.options.getUser('kullanıcı');
  const reason = interaction.options.getString('sebep') || 'Sebep belirtilmedi';

  const targetMember = await interaction.guild.members.fetch(target.id).catch(() => null);

  if (!targetMember) {
    const embed = createEmbed('error', 'Hata', 'Kullanıcı bulunamadı.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (target.id === interaction.user.id) {
    const embed = createEmbed('error', 'Hata', 'Kendinizi atamazsınız.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (target.bot) {
    const embed = createEmbed('error', 'Hata', 'Botları atamazsınız.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (!canModerate(interaction.member, targetMember)) {
    const embed = createEmbed('error', 'Hata', 'Bu kullanıcıyı atamazsınız.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (!targetMember.kickable) {
    const embed = createEmbed('error', 'Hata', 'Bu kullanıcıyı atma yetkim yok.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  DataManager.addAction(interaction.guild.id, 'kicks', {
    userId: target.id,
    moderatorId: interaction.user.id,
    reason
  });

  await sendLog(interaction.guild, 'Kick', interaction.user, target, reason);

  const dmEmbed = createEmbed(
    'warning',
    `${interaction.guild.name} - Atıldınız`,
    `**Sebep:** ${reason}`
  );

  await target.send({ embeds: [dmEmbed] }).catch(() => {});

  await targetMember.kick(reason);

  const embed = createEmbed(
    'success',
    'Kullanıcı Atıldı',
    `${target.tag} sunucudan atıldı.\n**Sebep:** ${reason}`
  );

  await interaction.reply({ embeds: [embed] });
}
