import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { DataManager } from '../../utils/dataManager.js';
import { createEmbed } from '../../utils/embedBuilder.js';
import { sendLog } from '../../utils/logger.js';
import { hasModPermission, canModerate } from '../../utils/permissions.js';

export const data = new SlashCommandBuilder()
  .setName('mute')
  .setDescription('Bir kullanıcıyı susturur')
  .addUserOption(option =>
    option
      .setName('kullanıcı')
      .setDescription('Susturulacak kullanıcı')
      .setRequired(true)
  )
  .addIntegerOption(option =>
    option
      .setName('süre')
      .setDescription('Susturma süresi (dakika)')
      .setRequired(true)
      .setMinValue(1)
      .setMaxValue(40320)
  )
  .addStringOption(option =>
    option
      .setName('sebep')
      .setDescription('Susturma sebebi')
      .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

export async function execute(interaction) {
  if (!hasModPermission(interaction.member)) {
    const embed = createEmbed('error', 'Yetki Hatası', 'Bu komutu kullanmak için yeterli yetkiniz yok.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (!DataManager.isFeatureEnabled(interaction.guild.id, 'dangerousProtection')) {
    const limitCheck = DataManager.checkLimit(interaction.guild.id, 'mutes');

    if (!limitCheck.withinLimit) {
      const embed = createEmbed(
        'error',
        'Limit Aşıldı',
        `Saatlik mute limiti aşıldı. (${limitCheck.current}/${limitCheck.limit})\nGüvenlik için işlem durduruldu.`
      );
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }
  }

  const target = interaction.options.getUser('kullanıcı');
  const duration = interaction.options.getInteger('süre');
  const reason = interaction.options.getString('sebep') || 'Sebep belirtilmedi';

  const targetMember = await interaction.guild.members.fetch(target.id).catch(() => null);

  if (!targetMember) {
    const embed = createEmbed('error', 'Hata', 'Kullanıcı bulunamadı.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (target.id === interaction.user.id) {
    const embed = createEmbed('error', 'Hata', 'Kendinizi susturamaz sınız.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (target.bot) {
    const embed = createEmbed('error', 'Hata', 'Botları susturamaz sınız.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (!canModerate(interaction.member, targetMember)) {
    const embed = createEmbed('error', 'Hata', 'Bu kullanıcıyı susturamaz sınız.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (!targetMember.moderatable) {
    const embed = createEmbed('error', 'Hata', 'Bu kullanıcıyı susturma yetkim yok.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const durationMs = duration * 60 * 1000;

  await targetMember.timeout(durationMs, reason);

  DataManager.addAction(interaction.guild.id, 'mutes', {
    userId: target.id,
    moderatorId: interaction.user.id,
    reason,
    duration
  });

  await sendLog(
    interaction.guild,
    'Mute',
    interaction.user,
    target,
    reason,
    { duration: `${duration} dakika` }
  );

  const dmEmbed = createEmbed(
    'warning',
    `${interaction.guild.name} - Susturuldunuz`,
    `**Sebep:** ${reason}\n**Süre:** ${duration} dakika`
  );

  await target.send({ embeds: [dmEmbed] }).catch(() => {});

  const embed = createEmbed(
    'success',
    'Kullanıcı Susturuldu',
    `${target.tag} susturuldu.\n**Sebep:** ${reason}\n**Süre:** ${duration} dakika`
  );

  await interaction.reply({ embeds: [embed] });
}
