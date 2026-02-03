import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { DataManager } from '../../utils/dataManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const config = JSON.parse(readFileSync(join(__dirname, '../../config.json'), 'utf8'));

export const data = new SlashCommandBuilder()
  .setName('suggest')
  .setDescription('Sunucu için bir öneride bulunun')
  .addStringOption(option =>
    option.setName('önerilen')
      .setDescription('Öneriniz')
      .setRequired(true)
  );

export async function execute(interaction) {
  const suggestion = interaction.options.getString('öneriniz');

  const data = DataManager.loadGuildData(interaction.guild.id);
  if (!data.suggestions) data.suggestions = [];

  const suggestionId = Date.now();
  
  const suggestionData = {
    id: suggestionId,
    userId: interaction.user.id,
    content: suggestion,
    timestamp: Date.now(),
    upvotes: 0,
    downvotes: 0,
    status: 'pending'
  };

  data.suggestions.push(suggestionData);
  DataManager.saveGuildData(interaction.guild.id, data);

  const embed = new EmbedBuilder()
    .setTitle('✅ Öneriniz Kaydedildi')
    .setDescription(`Teşekkürler ${interaction.user.mention}!\n\n**Öneriniz:** ${suggestion}`)
    .setColor(config.colors.success)
    .setFooter({ text: `Önerili ID: ${suggestionId}` })
    .setTimestamp();

  await interaction.reply({ embeds: [embed], ephemeral: true });

  // Suggestions kanalına gönder
  const suggestionsChannel = interaction.guild.channels.cache.find(ch => ch.name === 'suggestions' || ch.name === 'öneriler');
  
  if (suggestionsChannel) {
    const suggestionEmbed = new EmbedBuilder()
      .setTitle(`📝 Yeni Öneriye ${suggestionId}`)
      .setDescription(suggestion)
      .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() })
      .addFields(
        { name: 'Durum', value: '⏳ Beklemede', inline: true },
        { name: 'Oylar', value: '👍 0 | 👎 0', inline: true }
      )
      .setColor(config.colors.info)
      .setTimestamp();

    const message = await suggestionsChannel.send({ embeds: [suggestionEmbed] });
    await message.react('👍');
    await message.react('👎');
  }
}
