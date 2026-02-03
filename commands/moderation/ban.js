import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { DataManager } from '../../utils/dataManager.js';
import { createEmbed } from '../../utils/embedBuilder.js';
import { sendLog } from '../../utils/logger.js';
import { hasModPermission, canModerate } from '../../utils/permissions.js';

export const data = new SlashCommandBuilder()
  .setName('ban')
  .setDescription('Bir kullanıcıyı sunucudan yasaklar')
  .addUserOption(option =>
    option
      .setName('kullanıcı')
      .setDescription('Yasaklanacak kullanıcı')
      .setRequired(true)
  )
  .addStringOption(option =>
    option
      .setName('sebep')
      .setDescription('Yasaklama sebebi')
      .setRequired(false)
  )
  .addIntegerOption(option =>
    option
      .setName('süre')
      .setDescription('Yasaklama süresi (gün)')
      .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers);

export async function execute(interaction) {
  if (!hasModPermission(interaction.member)) {
    const embed = createEmbed('error', 'Yetki Hatası', 'Bu komutu kullanmak için yeterli yetkiniz yok.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (!DataManager.isFeatureEnabled(interaction.guild.id, 'dangerousProtection')) {
    const limitCheck = DataManager.checkLimit(interaction.guild.id, 'bans');

    if (!limitCheck.withinLimit) {
      const embed = createEmbed(
        'error',
        'Limit Aşıldı',
        `Saatlik ban limiti aşıldı. (${limitCheck.current}/${limitCheck.limit})\nGüvenlik için işlem durduruldu.`
      );
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }
  }

  const target = interaction.options.getUser('kullanıcı');
  const reason = interaction.options.getString('sebep') || 'Sebep belirtilmedi';
  const duration = interaction.options.getInteger('süre');

  const targetMember = await interaction.guild.members.fetch(target.id).catch(() => null);

  if (targetMember) {
    if (target.id === interaction.user.id) {
      const embed = createEmbed('error', 'Hata', 'Kendinizi yasaklayamazsınız.');
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (target.bot) {
      const embed = createEmbed('error', 'Hata', 'Botları yasaklayamazsınız.');
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (!canModerate(interaction.member, targetMember)) {
      const embed = createEmbed('error', 'Hata', 'Bu kullanıcıyı yasaklayamazsınız.');
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (!targetMember.bannable) {
      const embed = createEmbed('error', 'Hata', 'Bu kullanıcıyı yasaklama yetkim yok.');
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }
  }

  DataManager.addAction(interaction.guild.id, 'bans', {
    userId: target.id,
    moderatorId: interaction.user.id,
    reason,
    duration
  });

  await sendLog(
    interaction.guild,
    'Ban',
    interaction.user,
    target,
    reason,
    { duration: duration ? `${duration} gün` : 'Kalıcı' }
  );

  const dmEmbed = createEmbed(
    'error',
    `${interaction.guild.name} - Yasaklandınız`,
    `**Sebep:** ${reason}${duration ? `\n**Süre:** ${duration} gün` : ''}`
  );

  await target.send({ embeds: [dmEmbed] }).catch(() => {});

  await interaction.guild.members.ban(target.id, { reason, deleteMessageSeconds: 86400 });

  const embed = createEmbed(
    'success',
    'Kullanıcı Yasaklandı',
    `${target.tag} sunucudan yasaklandı.\n**Sebep:** ${reason}${duration ? `\n**Süre:** ${duration} gün` : ''}`
  );

  await interaction.reply({ embeds: [embed] });
}
