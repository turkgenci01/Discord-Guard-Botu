import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const config = JSON.parse(readFileSync(join(__dirname, '../../config.json'), 'utf8'));

export const data = new SlashCommandBuilder()
  .setName('userinfo')
  .setDescription('Kullanıcı hakkında detaylı bilgi gösterir')
  .addUserOption(option =>
    option.setName('kullanıcı')
      .setDescription('Bilgi görmek istediğiniz kullanıcı')
      .setRequired(false)
  );

export async function execute(interaction) {
  const user = interaction.options.getUser('kullanıcı') || interaction.user;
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

  const roles = member.roles.cache
    .filter(r => r.name !== '@everyone')
    .map(r => r.name)
    .join(', ') || 'Rol yok';

  const createdAt = Math.floor(user.createdTimestamp / 1000);
  const joinedAt = Math.floor(member.joinedTimestamp / 1000);

  const embed = new EmbedBuilder()
    .setTitle(`${user.username} - Detaylı Bilgi`)
    .setThumbnail(user.displayAvatarURL())
    .addFields(
      { name: '👤 Kullanıcı Adı', value: user.username, inline: true },
      { name: '🏷️ Takma Ad', value: member.nickname || 'Yok', inline: true },
      { name: '🆔 ID', value: user.id, inline: true },
      { name: '📅 Hesap Oluşturma', value: `<t:${createdAt}:F>`, inline: false },
      { name: '✅ Sunucuya Katılma', value: `<t:${joinedAt}:F>`, inline: false },
      { name: `🏆 Roller (${member.roles.cache.size - 1})`, value: roles || 'Rol yok', inline: false }
    )
    .setColor(member.displayColor || config.colors.mod)
    .setTimestamp();

  await interaction.reply({ embeds: [embed] });
}
