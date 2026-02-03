import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { createEmbed } from '../../utils/embedBuilder.js';
import { sendLog } from '../../utils/logger.js';
import { hasModPermission } from '../../utils/permissions.js';

export const data = new SlashCommandBuilder()
  .setName('unmute')
  .setDescription('Bir kullanıcının susturmasını kaldırır')
  .addUserOption(option =>
    option
      .setName('kullanıcı')
      .setDescription('Susturması kaldırılacak kullanıcı')
      .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

export async function execute(interaction) {
  if (!hasModPermission(interaction.member)) {
    const embed = createEmbed('error', 'Yetki Hatası', 'Bu komutu kullanmak için yeterli yetkiniz yok.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const target = interaction.options.getUser('kullanıcı');
  const targetMember = await interaction.guild.members.fetch(target.id).catch(() => null);

  if (!targetMember) {
    const embed = createEmbed('error', 'Hata', 'Kullanıcı bulunamadı.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (!targetMember.isCommunicationDisabled()) {
    const embed = createEmbed('error', 'Hata', 'Bu kullanıcı zaten susturulmamış.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  await targetMember.timeout(null);

  await sendLog(
    interaction.guild,
    'Unmute',
    interaction.user,
    target,
    'Susturma kaldırıldı'
  );

  const dmEmbed = createEmbed(
    'success',
    `${interaction.guild.name} - Susturma Kaldırıldı`,
    'Artık tekrar konuşabilirsiniz.'
  );

  await target.send({ embeds: [dmEmbed] }).catch(() => {});

  const embed = createEmbed(
    'success',
    'Susturma Kaldırıldı',
    `${target.tag} kullanıcısının susturması kaldırıldı.`
  );

  await interaction.reply({ embeds: [embed] });
}
