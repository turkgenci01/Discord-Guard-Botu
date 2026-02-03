import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { DataManager } from '../../utils/dataManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const config = JSON.parse(readFileSync(join(__dirname, '../../config.json'), 'utf8'));

export const data = new SlashCommandBuilder()
  .setName('stats')
  .setDescription('Sunucu istatistiklerini gösterir');

export async function execute(interaction) {
  const data = DataManager.loadGuildData(interaction.guild.id);

  // İstatistikleri hesapla
  const totalWarns = Object.values(data.warns || {}).reduce((a, b) => a + b.length, 0);
  const totalBans = data.bans ? Object.keys(data.bans).length : 0;
  const totalMutes = data.mutes ? Object.keys(data.mutes).length : 0;
  const totalKicks = data.kicks ? Object.keys(data.kicks).length : 0;
  const totalUsers = Object.keys(data.levels || {}).length;
  const totalSuggestions = (data.suggestions || []).length;

  const activeBans = data.tempBans ? (data.tempBans.filter(b => b.unbanDate > Date.now()).length) : 0;
  const activeMutes = data.tempMutes ? (data.tempMutes.filter(m => m.unmuteDate > Date.now()).length) : 0;

  const embed = new EmbedBuilder()
    .setTitle(`${config.emojis.shield} ${interaction.guild.name} - Sunucu İstatistikleri`)
    .setThumbnail(interaction.guild.iconURL())
    .addFields(
      { name: '👥 Sunucu Bilgisi', value: `Üye Sayısı: **${interaction.guild.memberCount}**\nKanal Sayısı: **${interaction.guild.channels.cache.size}**\nRol Sayısı: **${interaction.guild.roles.cache.size}**`, inline: false },
      { name: '⚠️ Moderasyon İstatistikleri', value: `Toplam Uyarı: **${totalWarns}**\nToplam Kick: **${totalKicks}**\nToplam Ban: **${totalBans}**\nToplam Mute: **${totalMutes}**`, inline: false },
      { name: '🔴 Aktif Yaptırımlar', value: `Aktif Temp Ban: **${activeBans}**\nAktif Temp Mute: **${activeMutes}**`, inline: false },
      { name: '🎮 Sunucu Aktivitesi', value: `Aktif Kullanıcı: **${totalUsers}**\nÖneriye Gelen: **${totalSuggestions}**\nSeviyelendirme Aktif: **Evet ✅**\nEkonomi Sistemi: **Evet ✅**`, inline: false }
    )
    .setColor(config.colors.mod)
    .setFooter({ text: 'Sunucunuzun modern moderasyon botu' })
    .setTimestamp();

  await interaction.reply({ embeds: [embed] });
}
