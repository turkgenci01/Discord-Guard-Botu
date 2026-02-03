import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { DataManager } from '../../utils/dataManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const config = JSON.parse(readFileSync(join(__dirname, '../../config.json'), 'utf8'));

export const data = new SlashCommandBuilder()
  .setName('coins')
  .setDescription('Coin bakiyenizi gösterir');

export async function execute(interaction) {
  const data = DataManager.loadGuildData(interaction.guild.id);
  if (!data.economy) data.economy = {};
  
  const userId = interaction.user.id;
  const coins = data.economy[userId] || 0;

  const embed = new EmbedBuilder()
    .setTitle(`💰 ${interaction.user.username} - Coin Bakiyesi`)
    .setDescription(`Toplam coin: **${coins}** 🪙`)
    .addFields(
      { name: 'Günlük Bonus', value: '`/daily` komutu ile 100 coin kazanın!', inline: false },
      { name: 'Transfer', value: '`/transfer` komutu ile coin gönderebilirsiniz!', inline: false }
    )
    .setColor(config.colors.success)
    .setThumbnail(interaction.user.displayAvatarURL())
    .setTimestamp();

  await interaction.reply({ embeds: [embed], ephemeral: true });
}
