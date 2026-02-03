import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const config = JSON.parse(readFileSync(join(__dirname, '../../config.json'), 'utf8'));

export const data = new SlashCommandBuilder()
  .setName('serverinfo')
  .setDescription('Sunucu hakkında detaylı bilgi gösterir');

export async function execute(interaction) {
  const guild = interaction.guild;
  const createdAt = Math.floor(guild.createdTimestamp / 1000);

  const channels = {
    text: guild.channels.cache.filter(c => c.isTextBased()).size,
    voice: guild.channels.cache.filter(c => c.isVoiceBased()).size
  };

  const roles = guild.roles.cache.size;
  const emojis = guild.emojis.cache.size;

  const embed = new EmbedBuilder()
    .setTitle(`${guild.name} - Sunucu Bilgisi`)
    .setThumbnail(guild.iconURL())
    .addFields(
      { name: '🆔 Sunucu ID', value: guild.id, inline: true },
      { name: '👑 Sahip', value: `<@${guild.ownerId}>`, inline: true },
      { name: '📅 Oluşturma Tarihi', value: `<t:${createdAt}:F>`, inline: true },
      { name: '👥 Üye Sayısı', value: `${guild.memberCount}`, inline: true },
      { name: '🤖 Bot Sayısı', value: `${guild.members.cache.filter(m => m.user.bot).size}`, inline: true },
      { name: '🔓 Verification Level', value: guild.verificationLevel, inline: true },
      { name: '💬 Metin Kanalları', value: `${channels.text}`, inline: true },
      { name: '🔊 Ses Kanalları', value: `${channels.voice}`, inline: true },
      { name: '🏷️ Toplam Roller', value: `${roles}`, inline: true },
      { name: '😀 Emoji Sayısı', value: `${emojis}`, inline: true }
    )
    .setColor(config.colors.mod)
    .setTimestamp();

  await interaction.reply({ embeds: [embed] });
}
