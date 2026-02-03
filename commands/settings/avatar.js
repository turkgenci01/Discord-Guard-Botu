import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const config = JSON.parse(readFileSync(join(__dirname, '../../config.json'), 'utf8'));

export const data = new SlashCommandBuilder()
  .setName('avatar')
  .setDescription('Kullanıcının avatar resmini gösterir')
  .addUserOption(option =>
    option.setName('kullanıcı')
      .setDescription('Avatar görmek istediğiniz kullanıcı')
      .setRequired(false)
  );

export async function execute(interaction) {
  const user = interaction.options.getUser('kullanıcı') || interaction.user;

  const embed = new EmbedBuilder()
    .setTitle(`${user.username} - Avatar`)
    .setImage(user.displayAvatarURL({ size: 512 }))
    .setColor(config.colors.mod)
    .setFooter({ text: `ID: ${user.id}` })
    .setTimestamp();

  await interaction.reply({ embeds: [embed] });
}
