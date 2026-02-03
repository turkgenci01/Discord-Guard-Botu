import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { DataManager } from '../../utils/dataManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const config = JSON.parse(readFileSync(join(__dirname, '../../config.json'), 'utf8'));

export const data = new SlashCommandBuilder()
  .setName('tempmute')
  .setDescription('Kullanıcıyı belirli bir süre için susturur')
  .addUserOption(option =>
    option.setName('kullanıcı')
      .setDescription('Susturulacak kullanıcı')
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName('süre')
      .setDescription('Susturma süresi (1h, 1d, 1w vb)')
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName('sebep')
      .setDescription('Susturma sebebi')
      .setRequired(false)
  );

function parseDuration(duration) {
  const match = duration.match(/^(\d+)([hdwmsy])$/i);
  if (!match) return null;

  const amount = parseInt(match[1]);
  const unit = match[2].toLowerCase();

  const timeUnits = {
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
    w: 7 * 24 * 60 * 60 * 1000,
    m: 30 * 24 * 60 * 60 * 1000,
    y: 365 * 24 * 60 * 60 * 1000
  };

  return (timeUnits[unit] || 0) * amount;
}

export async function execute(interaction) {
  const user = interaction.options.getUser('kullanıcı');
  const duration = interaction.options.getString('süre');
  const reason = interaction.options.getString('sebep') || 'Sebep belirtilmedi';

  const member = await interaction.guild.members.fetch(user.id).catch(() => null);
  if (!member) {
    return interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setTitle('❌ Hata')
          .setDescription('Kullanıcı bulunmadı!')
          .setColor(config.colors.error)
      ],
      ephemeral: true
    });
  }

  const durationMs = parseDuration(duration);
  if (!durationMs) {
    return interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setTitle('❌ Hata')
          .setDescription('Geçersiz süre formatı! Örnek: 1h, 1d, 1w')
          .setColor(config.colors.error)
      ],
      ephemeral: true
    });
  }

  try {
    await member.timeout(durationMs, reason);

    // Veri kaydet
    const data = DataManager.loadGuildData(interaction.guild.id);
    if (!data.tempMutes) data.tempMutes = [];
    data.tempMutes.push({
      userId: user.id,
      muteDate: Date.now(),
      unmuteDate: Date.now() + durationMs,
      reason,
      moderator: interaction.user.id
    });
    DataManager.saveGuildData(interaction.guild.id, data);

    const formatDuration = (ms) => {
      const seconds = Math.floor(ms / 1000);
      const minutes = Math.floor(seconds / 60);
      const hours = Math.floor(minutes / 60);
      const days = Math.floor(hours / 24);

      if (days > 0) return `${days}g ${hours % 24}s`;
      if (hours > 0) return `${hours}s ${minutes % 60}d`;
      if (minutes > 0) return `${minutes}d`;
      return `${seconds}s`;
    };

    const embed = new EmbedBuilder()
      .setTitle('✅ Geçici Susturma')
      .setDescription(`${user.mention} **${formatDuration(durationMs)}** için susturuldu!`)
      .addFields(
        { name: 'Kullanıcı', value: `${user.tag} (${user.id})`, inline: true },
        { name: 'Moderatör', value: interaction.user.tag, inline: true },
        { name: 'Süre', value: formatDuration(durationMs), inline: true },
        { name: 'Sebep', value: reason, inline: false }
      )
      .setColor(config.colors.warning)
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });

    // Log kanalına gönder
    const logChannel = interaction.guild.channels.cache.find(ch => ch.name === 'moderasyon-log');
    if (logChannel) {
      logChannel.send({ embeds: [embed] }).catch(() => {});
    }
  } catch (error) {
    console.error('Tempmute hatası:', error);
    await interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setTitle('❌ Hata')
          .setDescription('Susturma işlemi başarısız!')
          .setColor(config.colors.error)
      ],
      ephemeral: true
    });
  }
}
