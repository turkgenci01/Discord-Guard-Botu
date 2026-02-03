import { createEmbed } from '../utils/embedBuilder.js';

export const name = 'interactionCreate';
export const once = false;

export async function execute(interaction) {
  if (!interaction.isChatInputCommand()) return;

  const command = interaction.client.commands.get(interaction.commandName);

  if (!command) {
    return;
  }

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(`Komut hatası (${interaction.commandName}):`, error);

    const embed = createEmbed(
      'error',
      'Hata',
      'Bu komutu çalıştırırken bir hata oluştu.'
    );

    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({ embeds: [embed], ephemeral: true });
    } else {
      await interaction.reply({ embeds: [embed], ephemeral: true });
    }
  }
}
