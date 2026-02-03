import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { DataManager } from '../../utils/dataManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const config = JSON.parse(readFileSync(join(__dirname, '../../config.json'), 'utf8'));

const XP_PER_MESSAGE = 10;
const XP_FOR_LEVEL = (level) => level * 100;

export const data = new SlashCommandBuilder()
  .setName('rank')
  .setDescription('Kullanıcının seviyesini ve XP bilgisini gösterir')
  .addUserOption(option =>
    option.setName('kullanıcı')
      .setDescription('Bilgi görmek istediğiniz kullanıcı')
      .setRequired(false)
  );

export async function execute(interaction) {
  const user = interaction.options.getUser('kullanıcı') || interaction.user;
  const data = DataManager.loadGuildData(interaction.guild.id);

  if (!data.levels) data.levels = {};
  if (!data.levels[user.id]) {
    data.levels[user.id] = { xp: 0, level: 1 };
  }

  const userLevel = data.levels[user.id];
  const currentLevelXp = XP_FOR_LEVEL(userLevel.level);
  const previousLevelXp = userLevel.level > 1 ? XP_FOR_LEVEL(userLevel.level - 1) : 0;
  const xpProgress = Math.min(userLevel.xp - previousLevelXp, currentLevelXp);
  const totalLevelXp = currentLevelXp - previousLevelXp;
  const progressPercent = Math.round((xpProgress / totalLevelXp) * 100);

  // Progress bar oluştur
  const progressBar = createProgressBar(progressPercent, 20);

  const embed = new EmbedBuilder()
    .setTitle(`${user.username} - Seviye ve XP`)
    .setThumbnail(user.displayAvatarURL())
    .addFields(
      { name: '📊 Seviye', value: `**${userLevel.level}**`, inline: true },
      { name: '⭐ Toplam XP', value: `**${userLevel.xp}** XP`, inline: true },
      { name: '\u200B', value: '\u200B', inline: true },
      { name: 'Seviyeleme Bilgisi', value: `${progressBar} **${progressPercent}%**\n${xpProgress}/${totalLevelXp} XP`, inline: false }
    )
    .setColor(config.colors.mod)
    .setFooter({ text: 'Her mesaj ile 10 XP kazanın!' })
    .setTimestamp();

  await interaction.reply({ embeds: [embed] });
}

function createProgressBar(percent, size = 20) {
  const filled = Math.round((percent / 100) * size);
  const empty = size - filled;
  return '🟩'.repeat(filled) + '⬜'.repeat(empty);
}

// Exports for using in messageCreate
export function addXP(guildId, userId) {
  const data = DataManager.loadGuildData(guildId);
  if (!data.levels) data.levels = {};
  if (!data.levels[userId]) {
    data.levels[userId] = { xp: 0, level: 1 };
  }

  data.levels[userId].xp += XP_PER_MESSAGE;

  // Level kontrol et
  let currentRequiredXp = XP_FOR_LEVEL(data.levels[userId].level);
  if (data.levels[userId].xp >= currentRequiredXp) {
    data.levels[userId].level += 1;
  }

  DataManager.saveGuildData(guildId, data);
  return data.levels[userId];
}
