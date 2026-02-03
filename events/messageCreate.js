import { checkSpam, checkProfanity, checkAd } from '../systems/autoMod.js';
import { hasModPermission } from '../utils/permissions.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { addXP } from '../commands/settings/rank.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const config = JSON.parse(readFileSync(join(__dirname, '../config.json'), 'utf8'));

export const name = 'messageCreate';
export const once = false;

export async function execute(message) {
  if (message.author.bot) return;
  if (!message.guild) return;

  // XP Kazan
  const userLevel = addXP(message.guild.id, message.author.id);

  // Otomatik moderasyon kontrolleri
  if (!hasModPermission(message.member)) {
    const isSpam = await checkSpam(message);
    if (isSpam) return;

    const hasProfanity = await checkProfanity(message);
    if (hasProfanity) return;

    const hasAd = await checkAd(message);
    if (hasAd) return;
  }

  // Prefix komut sistemi
  if (!message.content.startsWith(config.prefix)) return;

  const args = message.content.slice(config.prefix.length).trim().split(/ +/);
  const commandName = args.shift().toLowerCase();

  const command = message.client.prefixCommands.get(commandName);
  
  if (!command) return;

  try {
    // Uyumlu interaction nesnesi oluştur
    const fakeInteraction = {
      user: message.author,
      member: message.member,
      guild: message.guild,
      channel: message.channel,
      client: message.client,
      replied: false,
      deferred: false,
      options: {
        getString: (name) => args[0] || null,
        getUser: (name) => message.mentions.users.first() || null,
        getMember: (name) => message.mentions.members.first() || null,
        getChannel: (name) => message.mentions.channels.first() || null,
        getRole: (name) => message.mentions.roles.first() || null,
        getNumber: (name) => parseInt(args[0]) || null
      },
      reply: async (options) => {
        if (typeof options === 'string') {
          return message.reply(options);
        }
        return message.reply(options);
      },
      deferReply: async () => { },
      editReply: async (options) => {
        return message.edit(options);
      }
    };

    await command.execute(fakeInteraction);
  } catch (error) {
    console.error(`❌ Prefix komut hatası (${commandName}):`, error);
    message.reply({
      content: '❌ Komut çalıştırılırken bir hata oluştu!',
      ephemeral: true
    }).catch(() => {});
  }
}
