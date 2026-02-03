import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { DataManager } from '../../utils/dataManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const config = JSON.parse(readFileSync(join(__dirname, '../../config.json'), 'utf8'));

export const data = new SlashCommandBuilder()
  .setName('daily')
  .setDescription('Günlük 100 coin bonus alır');

export async function execute(interaction) {
  const data = DataManager.loadGuildData(interaction.guild.id);
  if (!data.economy) data.economy = {};
  if (!data.lastDaily) data.lastDaily = {};

  const userId = interaction.user.id;
  const now = Date.now();
  const lastDaily = data.lastDaily[userId] || 0;
  const dailyResetTime = 24 * 60 * 60 * 1000; // 24 saat

  if (now - lastDaily < dailyResetTime) {
    const remainingMs = dailyResetTime - (now - lastDaily);
    const hours = Math.floor(remainingMs / (60 * 60 * 1000));
    const minutes = Math.floor((remainingMs % (60 * 60 * 1000)) / (60 * 1000));

    return interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setTitle('❌ Günlük Bonus Bekleme')
          .setDescription(`Bir sonraki bonus için **${hours}s ${minutes}d** bekleyin!`)
          .setColor(config.colors.warning)
      ],
      ephemeral: true
    });
  }

  // Bonus ver
  data.economy[userId] = (data.economy[userId] || 0) + 100;
  data.lastDaily[userId] = now;
  DataManager.saveGuildData(interaction.guild.id, data);

  const embed = new EmbedBuilder()
    .setTitle('💰 Günlük Bonus!')
    .setDescription('**+100** 🪙 coin kazandınız!')
    .addFields(
      { name: 'Toplam Bakiye', value: `**${data.economy[userId]}** 🪙`, inline: true }
    )
    .setColor(config.colors.success)
    .setTimestamp();

  await interaction.reply({ embeds: [embed], ephemeral: true });
}
