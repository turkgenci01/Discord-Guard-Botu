import { SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { DataManager } from '../../utils/dataManager.js';
import { createEmbed } from '../../utils/embedBuilder.js';

export const data = new SlashCommandBuilder()
  .setName('mod-sistemi-sıfırla')
  .setDescription('Moderasyon sistemini tamamen sıfırlar')
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

export async function execute(interaction) {
  if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
    const embed = createEmbed('error', 'Yetki Hatası', 'Bu komutu sadece yöneticiler kullanabilir.');
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const embed = createEmbed(
    'warning',
    'Sistem Sıfırlama Onayı',
    '⚠️ Bu işlem tüm moderasyon ayarlarını, logları ve geçmişi silecektir!\n\nDevam etmek istediğinize emin misiniz?'
  );

  const row = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('confirm_reset')
        .setLabel('Evet, Sıfırla')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId('cancel_reset')
        .setLabel('İptal')
        .setStyle(ButtonStyle.Secondary)
    );

  const response = await interaction.reply({
    embeds: [embed],
    components: [row],
    ephemeral: true,
    fetchReply: true
  });

  const collector = response.createMessageComponentCollector({
    time: 30000
  });

  collector.on('collect', async i => {
    if (i.user.id !== interaction.user.id) {
      await i.reply({ content: 'Bu butonu sadece komutu kullanan kişi kullanabilir.', ephemeral: true });
      return;
    }

    if (i.customId === 'confirm_reset') {
      const defaultData = DataManager.getDefaultGuildData();
      defaultData.guildId = interaction.guild.id;
      DataManager.saveGuildData(interaction.guild.id, defaultData);

      const successEmbed = createEmbed(
        'success',
        'Sistem Sıfırlandı',
        'Moderasyon sistemi başarıyla sıfırlandı.'
      );

      await i.update({ embeds: [successEmbed], components: [] });
    } else {
      const cancelEmbed = createEmbed('info', 'İptal Edildi', 'Sistem sıfırlama işlemi iptal edildi.');
      await i.update({ embeds: [cancelEmbed], components: [] });
    }

    collector.stop();
  });

  collector.on('end', collected => {
    if (collected.size === 0) {
      const timeoutEmbed = createEmbed('error', 'Zaman Aşımı', 'Sistem sıfırlama işlemi zaman aşımına uğradı.');
      interaction.editReply({ embeds: [timeoutEmbed], components: [] }).catch(() => {});
    }
  });
}
