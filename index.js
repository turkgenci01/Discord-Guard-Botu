import { Client, Collection, GatewayIntentBits, REST, Routes, ActivityType } from 'discord.js';
import { readdirSync, readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const config = JSON.parse(readFileSync(join(__dirname, 'config.json'), 'utf8'));

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildModeration
  ]
});

client.commands = new Collection();
client.prefixCommands = new Collection();

async function loadCommands() {
  const commandFolders = readdirSync(join(__dirname, 'commands'));

  for (const folder of commandFolders) {
    const commandFiles = readdirSync(join(__dirname, 'commands', folder)).filter(
      file => file.endsWith('.js')
    );

    for (const file of commandFiles) {
      const command = await import(`./commands/${folder}/${file}`);
      if (command.data && command.execute) {
        client.commands.set(command.data.name, command);
        client.prefixCommands.set(command.data.name, command);
        console.log(`✅ Komut yüklendi: ${command.data.name} (/ ve ${config.prefix} ile)`);
      }
    }
  }
}

async function loadEvents() {
  const eventFiles = readdirSync(join(__dirname, 'events')).filter(
    file => file.endsWith('.js')
  );

  for (const file of eventFiles) {
    const event = await import(`./events/${file}`);
    if (event.name && event.execute) {
      if (event.once) {
        client.once(event.name, (...args) => event.execute(...args));
      } else {
        client.on(event.name, (...args) => event.execute(...args));
      }
      console.log(`✅ Event yüklendi: ${event.name}`);
    }
  }
}

async function registerCommands() {
  const commands = [];

  client.commands.forEach(command => {
    commands.push(command.data.toJSON());
  });

  const rest = new REST({ version: '10' }).setToken(config.token);

  try {
    console.log('🔄 Slash komutları kaydediliyor...');
    await rest.put(
      Routes.applicationCommands(config.clientId),
      { body: commands }
    );
    console.log('✅ Slash komutları kaydedildi!');
  } catch (error) {
    console.error('❌ Komut kaydetme hatası:', error);
  }
}

function startPresenceRotation() {
  const statuses = [
    { name: '⚙️ Moderasyon aktif', type: ActivityType.Watching },
    { name: '🛡️ Sunucu koruma açık', type: ActivityType.Watching },
    { name: '/help ile komutlara bakın', type: ActivityType.Playing },
    { name: '🔔 Yeni üye geldi', type: ActivityType.Listening }
  ];

  let index = 0;

  setInterval(() => {
    client.user.setPresence({
      activities: [statuses[index]],
      status: 'online'
    });

    index = (index + 1) % statuses.length;
  }, 15000);
}

client.once('ready', () => {
  console.log(`✅ Bot hazır: ${client.user.tag}`);
  console.log(`📊 ${client.guilds.cache.size} sunucuda aktif`);
  startPresenceRotation();
});

async function start() {
  await loadCommands();
  await loadEvents();
  await registerCommands();

  client.login(config.token).catch(error => {
    console.error('❌ Bot giriş hatası:', error);
    console.log('\n⚠️  config.json dosyasını düzenleyip bot token ve client ID ekleyin!');
    process.exit(1);
  });
}

start();
