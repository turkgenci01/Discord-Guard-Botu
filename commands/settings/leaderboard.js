import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { DataManager } from '../../utils/dataManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const config = JSON.parse(readFileSync(join(__dirname, '../../config.json'), 'utf8'));

export const data = new SlashCommandBuilder()
  .setName('leaderboard')
  .setDescription('Sunucunun XP leaderboard\'ını gösterir')
  .addStringOption(option =>
    option.setName('tip')
      .setDescription('Leaderboard tipi')
      .addChoices(
        { name: 'XP', value: 'xp' },
        { name: 'Coin', value: 'coin' }
      )
      .setRequired(false)
  );

export async function execute(interaction) {
  const type = interaction.options.getString('tip') || 'xp';
  const data = DataManager.loadGuildData(interaction.guild.id);

  let entries = [];

  if (type === 'xp') {
    if (!data.levels) data.levels = {};
    
    entries = Object.entries(data.levels)
      .sort((a, b) => b[1].xp - a[1].xp)
      .slice(0, 10);
  } else {
    if (!data.economy) data.economy = {};
    
    entries = Object.entries(data.economy)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
  }

  if (entries.length === 0) {
    return interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setTitle('📊 Leaderboard')
          .setDescription('Henüz veri yok!')
          .setColor(config.colors.info)
      ],
      ephemeral: true
    });
  }

  let leaderboardText = '';

  for (let i = 0; i < entries.length; i++) {
    const [userId, value] = entries[i];
    const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

    try {
      const user = await interaction.client.users.fetch(userId);
      const displayValue = type === 'xp' ? `${value.xp} XP (Lvl: ${value.level})` : `${value} 🪙`;
      leaderboardText += `${medals[i]} **${user.username}** - ${displayValue}\n`;
    } catch {
      leaderboardText += `${medals[i]} **Bilinmeyen Kullanıcı** - ...\n`;
    }
  }

  const embed = new EmbedBuilder()
    .setTitle(`📊 ${type.toUpperCase()} Leaderboard`)
    .setDescription(leaderboardText)
    .setColor(config.colors.mod)
    .setFooter({ text: `Toplam ${entries.length} kişi listede` })
    .setTimestamp();

  await interaction.reply({ embeds: [embed] });
}
