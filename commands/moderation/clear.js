import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { createEmbed } from '../../utils/embedBuilder.js';
import { hasModPermission } from '../../utils/permissions.js';

export const data = new SlashCommandBuilder()
  .setName('temizle')
  .setDescription('Belirtilen sayıda mesajı siler')
  .addIntegerOption(option =>
    option
      .setName('adet')
      .setDescription('Silinecek mesaj sayısı (1-100)')
      .setRequired(true)
      .setMinValue(1)
      .setMaxValue(100)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages);

export async function execute(interaction) {
  if (!hasModPermission(interaction.member)) {
    const embed = createEmbed('error', 'Yetki Hatası', 'Bu komutu kullanmak için yeterli yetkiniz yok.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const amount = interaction.options.getInteger('adet');

  if (!interaction.channel.permissionsFor(interaction.guild.members.me).has(PermissionFlagsBits.ManageMessages)) {
    const embed = createEmbed('error', 'Hata', 'Mesajları silme yetkim yok.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  await interaction.deferReply({ ephemeral: true });

  try {
    const deleted = await interaction.channel.bulkDelete(amount, true);

    const embed = createEmbed(
      'success',
      'Mesajlar Silindi',
      `${deleted.size} mesaj başarıyla silindi.`
    );

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error('Mesaj silme hatası:', error);
    const embed = createEmbed('error', 'Hata', 'Mesajlar silinirken bir hata oluştu.');
    await interaction.editReply({ embeds: [embed] });
  }
}
