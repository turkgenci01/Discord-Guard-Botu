import { DataManager } from '../utils/dataManager.js';
import { createEmbed } from '../utils/embedBuilder.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const config = JSON.parse(readFileSync(join(__dirname, '../config.json'), 'utf8'));

export const name = 'guildMemberAdd';
export const once = false;

export async function execute(member) {
  const data = DataManager.loadGuildData(member.guild.id);

  if (DataManager.isFeatureEnabled(member.guild.id, 'welcomeMessages')) {
    const welcomeEmbed = createEmbed(
      'success',
      `${config.emojis.bell} Hoşgeldin!`,
      `${member} sunucumuza hoş geldin!\n\nŞu anda **${member.guild.memberCount}** üyeyiz.`
    );

    try {
      await member.send({ embeds: [welcomeEmbed] });
    } catch (error) {
    }

    if (data.welcomeChannel) {
      const channel = await member.guild.channels.fetch(data.welcomeChannel).catch(() => null);
      if (channel) {
        await channel.send({ embeds: [welcomeEmbed] }).catch(() => {});
      }
    }
  }

  if (DataManager.isFeatureEnabled(member.guild.id, 'autoRole') && data.autoRole) {
    const role = await member.guild.roles.fetch(data.autoRole).catch(() => null);
    if (role) {
      await member.roles.add(role).catch(() => {});
    }
  }
}
