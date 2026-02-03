import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { DataManager } from '../../utils/dataManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const config = JSON.parse(readFileSync(join(__dirname, '../../config.json'), 'utf8'));

export const data = new SlashCommandBuilder()
  .setName('transfer')
  .setDescription('Coinlerinizi başka birine gönderin')
  .addUserOption(option =>
    option.setName('kullanıcı')
      .setDescription('Coin gönderilecek kullanıcı')
      .setRequired(true)
  )
  .addNumberOption(option =>
    option.setName('miktar')
      .setDescription('Gönderilecek coin miktarı')
      .setRequired(true)
  );

export async function execute(interaction) {
  const recipient = interaction.options.getUser('kullanıcı');
  const amount = interaction.options.getNumber('miktar');

  if (recipient.id === interaction.user.id) {
    return interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setTitle('❌ Hata')
          .setDescription('Kendinize coin gönderemezsiniz!')
          .setColor(config.colors.error)
      ],
      ephemeral: true
    });
  }

  if (amount <= 0) {
    return interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setTitle('❌ Hata')
          .setDescription('Miktar 0 dan büyük olmalıdır!')
          .setColor(config.colors.error)
      ],
      ephemeral: true
    });
  }

  const data = DataManager.loadGuildData(interaction.guild.id);
  if (!data.economy) data.economy = {};

  const senderCoins = data.economy[interaction.user.id] || 0;

  if (senderCoins < amount) {
    return interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setTitle('❌ Yetersiz Bakiye')
          .setDescription(`Yeterli coin'iniz yok! Sahip olduğunuz: **${senderCoins}** 🪙`)
          .setColor(config.colors.error)
      ],
      ephemeral: true
    });
  }

  // Transfer yap
  data.economy[interaction.user.id] = senderCoins - amount;
  data.economy[recipient.id] = (data.economy[recipient.id] || 0) + amount;
  DataManager.saveGuildData(interaction.guild.id, data);

  const embed = new EmbedBuilder()
    .setTitle('✅ Transfer Başarılı')
    .setDescription(`${recipient.mention} adına **${amount}** 🪙 gönderildi!`)
    .addFields(
      { name: 'Gönderen', value: `${interaction.user.tag}\nYeni Bakiye: **${data.economy[interaction.user.id]}** 🪙`, inline: true },
      { name: 'Alan', value: `${recipient.tag}\nYeni Bakiye: **${data.economy[recipient.id]}** 🪙`, inline: true }
    )
    .setColor(config.colors.success)
    .setTimestamp();

  await interaction.reply({ embeds: [embed] });
}
