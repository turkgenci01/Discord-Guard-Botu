import { DataManager } from '../utils/dataManager.js';
import { sendAutoModLog } from '../utils/logger.js';

const spamTracking = new Map();
const profanityWords = [
  'amk', 'aq', 'orospu', 'piç', 'sik', 'amına', 'götüne',
  'yarrak', 'anan', 'sikerim', 'siktir', 'pezevenk'
];

export async function checkSpam(message) {
  if (!DataManager.isFeatureEnabled(message.guild.id, 'spamFilter')) {
    return false;
  }

  const userId = message.author.id;
  const guildId = message.guild.id;
  const key = `${guildId}-${userId}`;

  if (!spamTracking.has(key)) {
    spamTracking.set(key, []);
  }

  const userMessages = spamTracking.get(key);
  const now = Date.now();

  userMessages.push(now);

  const recentMessages = userMessages.filter(time => now - time < 5000);
  spamTracking.set(key, recentMessages);

  if (recentMessages.length > 5) {
    await message.delete().catch(() => {});

    await sendAutoModLog(
      message.guild,
      'Spam Engelleme',
      message.author,
      message.content.substring(0, 100),
      '5 saniyede 5\'ten fazla mesaj'
    );

    const data = DataManager.loadGuildData(guildId);

    if (DataManager.isFeatureEnabled(guildId, 'autoMute')) {
      const warnings = DataManager.getWarnings(guildId, userId);

      if (warnings.length >= 3) {
        const member = await message.guild.members.fetch(userId).catch(() => null);
        if (member && member.moderatable) {
          await member.timeout(5 * 60 * 1000, 'Otomatik: Spam');
          await sendAutoModLog(
            message.guild,
            'Otomatik Mute',
            message.author,
            'Spam',
            '3 uyarı sonrası otomatik susturma (5 dakika)'
          );
        }
      } else {
        DataManager.addWarning(guildId, userId, 'SYSTEM', 'Spam');
      }
    }

    spamTracking.set(key, []);
    return true;
  }

  return false;
}

export async function checkProfanity(message) {
  if (!DataManager.isFeatureEnabled(message.guild.id, 'profanityFilter')) {
    return false;
  }

  const content = message.content.toLowerCase();
  const hasProfanity = profanityWords.some(word => content.includes(word));

  if (hasProfanity) {
    await message.delete().catch(() => {});

    await sendAutoModLog(
      message.guild,
      'Küfür Engelleme',
      message.author,
      '[Küfürlü içerik]',
      'Otomatik küfür filtresi'
    );

    DataManager.addWarning(message.guild.id, message.author.id, 'SYSTEM', 'Küfür kullanımı');

    try {
      await message.author.send({
        content: `⚠️ **${message.guild.name}** sunucusunda küfür kullanımı yasaktır. Mesajınız silindi ve uyarı aldınız.`
      });
    } catch (error) {
    }

    return true;
  }

  return false;
}

export async function checkAd(message) {
  if (!DataManager.isFeatureEnabled(message.guild.id, 'adFilter')) {
    return false;
  }

  const inviteRegex = /(discord\.gg|discordapp\.com\/invite|discord\.com\/invite)\/[a-zA-Z0-9]+/gi;
  const linkRegex = /(https?:\/\/)?(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/gi;

  const hasInvite = inviteRegex.test(message.content);
  const hasLink = linkRegex.test(message.content);

  if (hasInvite || hasLink) {
    await message.delete().catch(() => {});

    await sendAutoModLog(
      message.guild,
      'Reklam Engelleme',
      message.author,
      message.content.substring(0, 100),
      hasInvite ? 'Discord davet linki' : 'Yetkisiz link paylaşımı'
    );

    DataManager.addWarning(
      message.guild.id,
      message.author.id,
      'SYSTEM',
      hasInvite ? 'Discord davet linki paylaşımı' : 'Yetkisiz link paylaşımı'
    );

    try {
      await message.author.send({
        content: `⚠️ **${message.guild.name}** sunucusunda izinsiz link/reklam paylaşımı yasaktır. Mesajınız silindi ve uyarı aldınız.`
      });
    } catch (error) {
    }

    return true;
  }

  return false;
}
