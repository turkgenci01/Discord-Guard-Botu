import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { DataManager } from '../../utils/dataManager.js';
import { createEmbed } from '../../utils/embedBuilder.js';

const features = {
  'auto-mute': { key: 'autoMute', name: 'Otomatik Mute' },
  'spam-filter': { key: 'spamFilter', name: 'Spam Filtresi' },
  'profanity-filter': { key: 'profanityFilter', name: 'Küfür Filtresi' },
  'ad-filter': { key: 'adFilter', name: 'Reklam Filtresi' },
  'welcome-messages': { key: 'welcomeMessages', name: 'Hoşgeldin Mesajları' },
  'auto-role': { key: 'autoRole', name: 'Otomatik Rol' },
  'dangerous-protection': { key: 'dangerousProtection', name: 'Tehlikeli İşlem Koruması' }
};

export const data = new SlashCommandBuilder()
  .setName('özellik')
  .setDescription('Bot özelliklerini yönetir')
  .addSubcommand(subcommand =>
    subcommand
      .setName('aç')
      .setDescription('Bir özelliği aktif eder')
      .addStringOption(option =>
        option
          .setName('özellik')
          .setDescription('Açılacak özellik')
          .setRequired(true)
          .addChoices(
            { name: 'Otomatik Mute', value: 'auto-mute' },
            { name: 'Spam Filtresi', value: 'spam-filter' },
            { name: 'Küfür Filtresi', value: 'profanity-filter' },
            { name: 'Reklam Filtresi', value: 'ad-filter' },
            { name: 'Hoşgeldin Mesajları', value: 'welcome-messages' },
            { name: 'Otomatik Rol', value: 'auto-role' },
            { name: 'Tehlikeli İşlem Koruması', value: 'dangerous-protection' }
          )
      )
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('kapat')
      .setDescription('Bir özelliği deaktif eder')
      .addStringOption(option =>
        option
          .setName('özellik')
          .setDescription('Kapatılacak özellik')
          .setRequired(true)
          .addChoices(
            { name: 'Otomatik Mute', value: 'auto-mute' },
            { name: 'Spam Filtresi', value: 'spam-filter' },
            { name: 'Küfür Filtresi', value: 'profanity-filter' },
            { name: 'Reklam Filtresi', value: 'ad-filter' },
            { name: 'Hoşgeldin Mesajları', value: 'welcome-messages' },
            { name: 'Otomatik Rol', value: 'auto-role' },
            { name: 'Tehlikeli İşlem Koruması', value: 'dangerous-protection' }
          )
      )
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('liste')
      .setDescription('Tüm özelliklerin durumunu gösterir')
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

export async function execute(interaction) {
  if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
    const embed = createEmbed('error', 'Yetki Hatası', 'Bu komutu sadece yöneticiler kullanabilir.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const subcommand = interaction.options.getSubcommand();

  if (subcommand === 'liste') {
    const data = DataManager.loadGuildData(interaction.guild.id);
    const featureList = Object.entries(features)
      .map(([key, info]) => {
        const status = data.features[info.key] ? '✅ Açık' : '❌ Kapalı';
        return `• **${info.name}:** ${status}`;
      })
      .join('\n');

    const embed = createEmbed('info', 'Özellikler', featureList);
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const featureKey = interaction.options.getString('özellik');
  const feature = features[featureKey];

  if (!feature) {
    const embed = createEmbed('error', 'Hata', 'Geçersiz özellik.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const enabled = subcommand === 'aç';
  DataManager.toggleFeature(interaction.guild.id, feature.key, enabled);

  const embed = createEmbed(
    'success',
    'Özellik Güncellendi',
    `**${feature.name}** ${enabled ? 'açıldı' : 'kapatıldı'}.`
  );

  await interaction.reply({ embeds: [embed] });
}
