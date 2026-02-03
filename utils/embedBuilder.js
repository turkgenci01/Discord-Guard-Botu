import { EmbedBuilder } from 'discord.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const config = JSON.parse(readFileSync(join(__dirname, '../config.json'), 'utf8'));

export function createEmbed(type, title, description) {
  const colors = {
    success: config.colors.success,
    error: config.colors.error,
    warning: config.colors.warning,
    info: config.colors.info,
    mod: config.colors.mod
  };

  const embed = new EmbedBuilder()
    .setTitle(title)
    .setDescription(description)
    .setColor(colors[type] || colors.info)
    .setTimestamp();

  return embed;
}

export function createLogEmbed(action, moderator, target, reason, extra = {}) {
  const embed = new EmbedBuilder()
    .setTitle(`${config.emojis.shield} Moderasyon: ${action}`)
    .setColor(config.colors.mod)
    .addFields(
      { name: 'Hedef', value: `${target.tag} (${target.id})`, inline: true },
      { name: 'Moderatör', value: `${moderator.tag} (${moderator.id})`, inline: true },
      { name: 'Sebep', value: reason || 'Belirtilmedi', inline: false }
    )
    .setTimestamp();

  if (extra.duration) {
    embed.addFields({ name: 'Süre', value: extra.duration, inline: true });
  }

  if (extra.warnings) {
    embed.addFields({ name: 'Toplam Uyarı', value: extra.warnings.toString(), inline: true });
  }

  return embed;
}

export function createWarnEmbed(warnings, target) {
  const embed = new EmbedBuilder()
    .setTitle(`${config.emojis.warning} Uyarılar - ${target.tag}`)
    .setColor(config.colors.warning)
    .setDescription(`Toplam ${warnings.length} uyarı`)
    .setTimestamp();

  warnings.slice(0, 10).forEach((warn, index) => {
    const date = new Date(warn.timestamp).toLocaleDateString('tr-TR');
    embed.addFields({
      name: `#${index + 1} - ${date}`,
      value: `Sebep: ${warn.reason}\nModeratör ID: ${warn.moderatorId}`,
      inline: false
    });
  });

  if (warnings.length > 10) {
    embed.setFooter({ text: `${warnings.length - 10} uyarı daha var...` });
  }

  return embed;
}
