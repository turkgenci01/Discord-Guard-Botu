import { SlashCommandBuilder, PermissionFlagsBits, ChannelType } from 'discord.js';
import { DataManager } from '../../utils/dataManager.js';
import { createEmbed } from '../../utils/embedBuilder.js';

export const data = new SlashCommandBuilder()
  .setName('log-kanal')
  .setDescription('Moderasyon log kanalını ayarlar')
  .addChannelOption(option =>
    option
      .setName('kanal')
      .setDescription('Log kanalı')
      .setRequired(true)
      .addChannelTypes(ChannelType.GuildText)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

export async function execute(interaction) {
  if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
    const embed = createEmbed('error', 'Yetki Hatası', 'Bu komutu sadece yöneticiler kullanabilir.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const channel = interaction.options.getChannel('kanal');

  const data = DataManager.loadGuildData(interaction.guild.id);
  data.logChannel = channel.id;
  DataManager.saveGuildData(interaction.guild.id, data);

  const embed = createEmbed(
    'success',
    'Log Kanalı Ayarlandı',
    `Moderasyon logları artık ${channel} kanalına gönderilecek.`
  );

  await interaction.reply({ embeds: [embed] });
}
