import { DataManager } from './dataManager.js';
import { createLogEmbed } from './embedBuilder.js';

export async function sendLog(guild, action, moderator, target, reason, extra = {}) {
  try {
    const data = DataManager.loadGuildData(guild.id);

    if (!data.logChannel) {
      return false;
    }

    const logChannel = await guild.channels.fetch(data.logChannel).catch(() => null);

    if (!logChannel) {
      return false;
    }

    const embed = createLogEmbed(action, moderator, target, reason, extra);
    await logChannel.send({ embeds: [embed] });

    return true;
  } catch (error) {
    console.error('Log gönderme hatası:', error);
    return false;
  }
}

export async function sendAutoModLog(guild, type, user, message, reason) {
  try {
    const data = DataManager.loadGuildData(guild.id);

    if (!data.logChannel) {
      return false;
    }

    const logChannel = await guild.channels.fetch(data.logChannel).catch(() => null);

    if (!logChannel) {
      return false;
    }

    const embed = createLogEmbed(
      `Otomatik ${type}`,
      { tag: 'Sistem', id: 'AUTO' },
      user,
      reason,
      { content: message }
    );

    await logChannel.send({ embeds: [embed] });

    return true;
  } catch (error) {
    console.error('Oto mod log hatası:', error);
    return false;
  }
}
