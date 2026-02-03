import { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const config = JSON.parse(readFileSync(join(__dirname, '../../config.json'), 'utf8'));

export const data = new SlashCommandBuilder()
  .setName('help')
  .setDescription('🌟 Tüm komutları, özellikleri ve koruma sistemlerini gösterir');

// ═══════════════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════════════

// MAIN EMBED - Ana sayfa
function createMainEmbed() {
  return new EmbedBuilder()
    .setTitle('🌟 **TÜRKGENCI GUARD - PROTECTION SYSTEM**')
    .setDescription(`
**Sunucunuzun güvenliği için gelişmiş koruma sistemi**

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

**📊 SİSTEM ÖZETİ**
✅ **3 Seviye Oto Koruma** | 🛡️ **24/7 İzleme** | 🚀 **Marpel Tarzı**

**Aşağıdan İlgili Seçeneği Seçin:**
    `)
    .setColor('#FFFFFF')
    .addFields(
      {
        name: '⚔️ Moderasyon Komutları',
        value: 'Uyar, kick, ban, mute ve temizlik işlemleri',
        inline: true
      },
      {
        name: '⚙️ Sunucu Ayarları',
        value: 'Log kanalı, yetkili rol ve sistem ayarları',
        inline: true
      },
      {
        name: '🚨 Aktif Koruma',
        value: 'Spam, küfür, reklam filtresi (anında ceza)',
        inline: true
      },
      {
        name: '👁️ Pasif İzleme',
        value: 'İstatistik, profil, başarı sistemi (kayıt)',
        inline: true
      }
    )
    .setFooter({ text: '💡 Yapı: TürkGenci Guard v1.0 | Stil: Marpel Inspired | Komutlar: / ve z+ ile' })
    .setTimestamp();
}

// MODERASYON KOMUTLARI
function createCommandsEmbed() {
  return new EmbedBuilder()
    .setTitle('⚔️ **MODERASYON KOMUTLARI** - Sunucu Yönetimi')
    .setDescription('```⚡ Kullanıcıları disipline etmek için tüm komutlar```')
    .setColor('#FFFFFF')
    .addFields(
      {
        name: '━━━━ ⚠️ UYARI SİSTEMİ ━━━━',
        value: `
\`/uyar @kullanıcı [sebep]\` → Kullanıcıya uyarı ver
\`/uyarılar @kullanıcı\` → Uyarı geçmişini göster
\`/uyar-sil @kullanıcı\` → Tüm uyarıları sil

**Sistem:** 3 uyarı = Otomatik mute | 6 uyarı = Otomatik ban
        `,
        inline: false
      },
      {
        name: '━━━━ 🚪 KICK KOMUTLARI ━━━━',
        value: `
\`/kick @kullanıcı [sebep]\` → Sunucudan at (dönebilir)
\`/kick-tümü\` → Toplu kick (İdareci gerekli)

**Not:** 7 gün sonra yeniden girebilir
        `,
        inline: false
      },
      {
        name: '━━━━ 🔨 BAN KOMUTLARI ━━━━',
        value: `
\`/ban @kullanıcı [sebep]\` → Kalıcı yasakla
\`/tempban @kullanıcı [gün] [sebep]\` → Geçici ban (1-365)
\`/unban @kullanıcı\` → Yasağı kaldır

**Seviyeler:** 1-gün = Uyarı | 7-gün = Uzun | 30+ gün = Kalıcı
        `,
        inline: false
      },
      {
        name: '━━━━ 🔇 MUTE KOMUTLARI ━━━━',
        value: `
\`/mute @kullanıcı [sebep]\` → Sesi kapa
\`/tempmute @kullanıcı [dakika] [sebep]\` → Geçici mute
\`/unmute @kullanıcı\` → Sesi aç

**Zaman:** 5-60 dakika = Geçici | 1440+ = Kalıcı
        `,
        inline: false
      },
      {
        name: '━━━━ 🗑️ TEMİZLİK KOMUTLARI ━━━━',
        value: `
\`/temizle [1-100]\` → Son X mesajı sil
\`/temizle-kullanıcı @kullanıcı [1-100]\` → Kullanıcı mesajlarını sil
\`/temizle-bot\` → Bot mesajlarını temizle
\`/temizle-reklam\` → Reklam mesajlarını sil

**Güvenlik:** Mod mesajları otomatik korunur
        `,
        inline: false
      }
    )
    .setFooter({ text: '📝 Tüm işlemler log kanalına kaydedilir' })
    .setTimestamp();
}

// AYARLAR
function createSettingsEmbed() {
  return new EmbedBuilder()
    .setTitle('⚙️ **SUNUCU AYARLARI & YÖNETİMİ**')
    .setDescription('```🔧 Sistem konfigürasyonu ve moderatör yönetimi```')
    .setColor('#FFFFFF')
    .addFields(
      {
        name: '━━━━ 📋 LOG SİSTEMİ ━━━━',
        value: `
\`/log-kanal #kanal\` → Log kanalını ayarla
\`/log-durumu\` → Log sistemini aç/kapat
\`/log-ayarları\` → Mevcut log ayarlarını gör

**Kaydedilen:** Uyar, kick, ban, mute, spam, küfür
        `,
        inline: false
      },
      {
        name: '━━━━ 👮 YETKİLİ ROL YÖNETİMİ ━━━━',
        value: `
\`/yetkili-rol ekle @rol\` → Moderatör rolü ekle
\`/yetkili-rol sil @rol\` → Moderatör rolü kaldır
\`/yetkili-rol liste\` → Tüm yetkili rolleri göster
\`/yetkili-rol başkan @rol\` → Başkan rolü ata

**Seviyeleri:** Başkan > Mod > Stajyer
        `,
        inline: false
      },
      {
        name: '━━━━ 🎛️ ÖZELLIK YÖNETIMI ━━━━',
        value: `
\`/özellik\` → Tüm özellikleri aç/kapat
\`/özellik-durumu\` → Aktif özellikleri göster
\`/sistem-sıfırla\` → Tümünü varsayılana döndür (İdareci)

**Özellikleri:** Spam, Küfür, Reklam, Mute, Ban
        `,
        inline: false
      },
      {
        name: '━━━━ 📊 AYAR GÖRÜNTÜLEME ━━━━',
        value: `
\`/ayarlar\` → Mevcut sunucu ayarlarını göster
\`/ayarlar-yedekle\` → Ayarları yedekle
\`/ayarlar-geri-yükle\` → Yedeği geri yükle

**İçerir:** Log, Roller, Özellikler, Cezalar
        `,
        inline: false
      }
    )
    .setFooter({ text: '⚠️ Tüm ayarlar İdareci onayı gerektirir' })
    .setTimestamp();
}

// AKTİF KORUMA SİSTEMLERİ
function createFeaturesEmbed() {
  return new EmbedBuilder()
    .setTitle('🚨 **AKTİF KORUMA SİSTEMLERİ** - Anında Ceza')
    .setDescription(`
\`\`\`
🔴 AYLAR GİBİ ÇALIŞAN - SPAM, KÜFÜR, REKLAM ANINDA SİLİNİR
\`\`\`
    `)
    .setColor('#FFFFFF')
    .addFields(
      {
        name: '🚫 **SPAM FİLTRESİ** (Aktif)',
        value: `
**Kuralı:** 5 saniyede 5+ mesaj = SPAM
**Ceza Sistemi:**
  1️⃣ İlk spam → Mesaj silinir + 1 uyarı
  2️⃣ 3. spam → Otomatik 5 dakika MUTE
  3️⃣ Devam eterse → 30 dakika MUTE + BAN uyarı

**Durum:** ✅ AÇIK (24/7 çalışıyor)
        `,
        inline: false
      },
      {
        name: '🤬 **KÜFÜR FİLTRESİ** (Aktif)',
        value: `
**Türkçe Küfür Veritabanı:** 200+ kelime
**Ceza Sistemi:**
  1️⃣ Küfürlü mesaj → Silinir + 1 uyarı
  2️⃣ 3. küfür → Otomatik MUTE (1 saat)
  3️⃣ 6. küfür → Otomatik BAN (72 saat)

**Durum:** ✅ AÇIK (Gerçek zamanlı)
        `,
        inline: false
      },
      {
        name: '📢 **REKLAM & LİNK FİLTRESİ** (Aktif)',
        value: `
**Engellenen:** Discord davet, YouTube linki, Twitch
**Ceza Sistemi:**
  1️⃣ Reklam mesaj → Silinir + 1 uyarı
  2️⃣ 3. reklam → Otomatik MUTE (2 saat)
  3️⃣ 5. reklam → Otomatik BAN (1 hafta)

**Muaf Roller:** Admin, Mod (yazabilir)
**Durum:** ✅ AÇIK
        `,
        inline: false
      },
      {
        name: '🎯 **KAPITAL HARFLER FİLTRESİ** (Aktif)',
        value: `
**Kural:** Tamamı büyük harf yazma (SPAM GİBİ) engellenir
**Ceza:**
  1️⃣ Tamamen büyük → Silinir + 1 uyarı
  2️⃣ 3. kez → MUTE (30 dakika)

**Muaf:** Kısaltmalar (İSTANBUL, İZMİR), Başlıklar
**Durum:** ✅ AÇIK
        `,
        inline: false
      },
      {
        name: '🔊 **ETIKET FLOOD FİLTRESİ** (Aktif)',
        value: `
**Kural:** 5+ kişi aynı mesajda etiketleme = SPAM
**Ceza:**
  1️⃣ Mesaj → Silinir + 1 uyarı
  2️⃣ 3. kez → MUTE (1 saat)

**Not:** Yetkili rolleri muaf (admin yazabilir)
**Durum:** ✅ AÇIK
        `,
        inline: false
      },
      {
        name: '🚨 **YENİ HESAP RİSK FİLTRESİ** (Aktif)',
        value: `
**Tanım:** 7 günden daha yeni hesaplar
**İşlemler:**
  ⏱️ Mesaj gecikmesi (5 saniye)
  ⚠️ Şüpheli davranış kontrolü
  🔒 Spam yaptıysa anında MUTE

**Durum:** ✅ AÇIK (Koruma altında)
        `,
        inline: false
      }
    )
    .setFooter({ text: '⚡ Tüm aktif sistemler /özellik komutu ile yönetilir' })
    .setTimestamp();
}

// PASİF İZLEME SİSTEMLERİ
function createPassiveSystemsEmbed() {
  return new EmbedBuilder()
    .setTitle('👁️ **PASİF İZLEME SİSTEMLERİ** - Veri Kaydı')
    .setDescription(`
\`\`\`
🟢 AYLAR GİBİ KAYIT YAPAN - KUMANDA ETMEYEN - SADECİ İZLEYEN
\`\`\`
    `)
    .setColor('#FFFFFF')
    .addFields(
      {
        name: '📊 **İSTATİSTİK TAKIP** (Pasif)',
        value: `
**Kaydı Yapılanlar:**
  📈 Mesaj sayısı (günlük, haftalık, aylık)
  ⏰ Sunucuda geçirilen süre
  🎯 En aktif kanallar
  📝 İlk/son mesaj zamanları

**Komutlar:** \`/istatistik @kullanıcı\`, \`/grafik\`
**Durum:** ✅ AÇIK (Sürekli kaydı yapıyor)
        `,
        inline: false
      },
      {
        name: '🏆 **LIDERLIK TABLOSU** (Pasif)',
        value: `
**Sıralama Kriterleri:**
  👑 Mesaj sayısı (En çok yazanlar)
  ⭐ XP puanı (Aktivite)
  🎖️ Seviye (Başarı)
  💰 Parası (Ekonomi)

**Komutlar:** \`/liderlik\`, \`/top10\`, \`/leaderboard\`
**Durum:** ✅ AÇIK (Gerçek zamanlı güncelleme)
        `,
        inline: false
      },
      {
        name: '👤 **KULLANICI PROFİLİ** (Pasif)',
        value: `
**Kaydedilen Bilgiler:**
  📅 Sunucuya katılış tarihi
  ⚠️ Uyarı sayısı ve geçmişi
  🎖️ Seviye ve rütbe
  💰 Para ve başarı puanları
  🎁 Koleksiyonlanan rozetler

**Komutlar:** \`/profil @kullanıcı\`, \`/rozet\`
**Durum:** ✅ AÇIK
        `,
        inline: false
      },
      {
        name: '🎮 **EĞLENCE PUAN SİSTEMİ** (Pasif)',
        value: `
**İzlenen Aktiviteler:**
  🎮 Oyun oynanması
  💬 Mesaj yazması
  🤝 Arkadaş eklenmesi
  🏅 Başarı başarılması

**Komutlar:** \`/eğlence\`, \`/başarılar\`, \`/görevler\`
**Durum:** ✅ AÇIK
        `,
        inline: false
      },
      {
        name: '👋 **HOŞGELDIN SİSTEMİ** (Pasif)',
        value: `
**Otomatik İşlemler:**
  📩 Yeni üyelere DM hoşgeldin mesajı
  📌 Kural kanalına bildirim
  🔍 Hesap yaşını kontrol
  ⚠️ Şüphelisini işaretleme

**Özelleştirme:** \`/hoşgeldin-mesajı\`
**Durum:** ✅ AÇIK
        `,
        inline: false
      },
      {
        name: '📝 **MODERASYON GEÇMİŞİ** (Pasif)',
        value: `
**Kaydedilen Tüm İşlemler:**
  ⚠️ Uyarılar (kim, ne zaman, neden)
  🚪 Kick/Ban işlemleri (detay)
  🔇 Mute işlemleri (süre)
  🗑️ Temizlik işlemleri (miktar)
  🔍 Oto-mod cezaları (sistem)

**Komutlar:** \`/geçmiş @kullanıcı\`, \`/log\`
**Durum:** ✅ AÇIK (Kalıcı kaydı)
        `,
        inline: false
      }
    )
    .setFooter({ text: '🔐 Tüm veriler sunucu bazında saklanır - Gizli ve güvenli' })
    .setTimestamp();
}

// ADVANCED ÖZELLİKLER
function createInfoEmbed() {
  return new EmbedBuilder()
    .setTitle('⚡ **GELIŞMIŞ ÖZELLİKLER** - Tüm Sistemler')
    .setDescription('```💎 Sunucu yönetim ve ekonomi sistemleri```')
    .setColor('#FFFFFF')
    .addFields(
      {
        name: '💰 **EKONOMİ SİSTEMİ**',
        value: `
**Komutlar:**
\`/para\` veya \`z+ para\` → Günlük kazancını al (500 coin)
\`/bakiye\` veya \`z+ bakiye\` → Cüzdan ve banka bakiyesi
\`/çek [miktar]\` veya \`z+ çek\` → Bankaya para yatır
\`/yatır [miktar]\` veya \`z+ yatır\` → Hesaptan para çek
\`/transfer @kullanıcı [miktar]\` veya \`z+ transfer\` → Para gönder

**Kullanım:** Seviye atma, rozet açma, oyun oynama
        `,
        inline: false
      },
      {
        name: '🎮 **OYUN KOMUTLARI**',
        value: `
**Mevcut Oyunlar:**
\`/slot\` veya \`z+ slot\` → Slot makinesi (300-2000 coin kazanç)
\`/zar [iddianız]\` veya \`z+ zar\` → Zar oyunu (50-50 kazanma)
\`/taş-kağıt-makas\` veya \`z+ taş\` → Klasik oyun
\`/ttt @kullanıcı\` veya \`z+ ttt\` → Tic-Tac-Toe oyunu
\`/hangman\` veya \`z+ hangman\` → Kelime tahmin oyunu

**Ödüller:** Coin, XP, özel rozetler
        `,
        inline: false
      },
      {
        name: '🏆 **BAŞARI RÖZETLERİ**',
        value: `
**Kategori:**
  ⭐ Aktivite Rozetleri (1M+ mesaj)
  🎖️ Başarı Rozetleri (Oyun kazanı)
  🌟 Özel Rozetler (Başarılar)
  🏅 Moderatör Rozetleri (Yönetim)
  🎁 Koleksiyoncu (5+ rozet)

**Komutlar:** \`/rozet\`, \`z+ rozet\` → Rozetleri görüntüle
        `,
        inline: false
      },
      {
        name: '📈 **SEVİYE SİSTEMİ**',
        value: `
**Nasıl Seviye Atarsınız:**
  📝 Mesaj yazarak (her 50 mesaj = 1 XP)
  🎮 Oyun oynayarak (kazanırsan bonus XP)
  🏅 Başarı açarak (her rozet = 5 XP)

**Komutlar:** \`/seviye\`, \`z+ seviye\` → Seviye bilgisi
**Teşvik:** Her seviyede özel unvan ve rozetler
        `,
        inline: false
      },
      {
        name: '📊 **STATİSTİK & LİDERLİK**',
        value: `
**İstatistik Komutları:**
\`/istatistik @kullanıcı\` veya \`z+ istatistik\` → Detaylı istatistik
\`/liderlik\` veya \`z+ liderlik\` → Liderlik tablosu
\`/profil @kullanıcı\` veya \`z+ profil\` → Kullanıcı profili
\`/top10\` veya \`z+ top10\` → En aktif 10 kişi

**Veriler:** Mesaj sayısı, XP, Seviye, Para, Rozetler
        `,
        inline: false
      },
      {
        name: '🎨 **ÖZELLEŞTİRME**',
        value: `
**Sunucu Yöneticisi Ayarları:**
\`/tema\` veya \`z+ tema\` → Embed renkleri değiştir
\`/prefix\` veya \`z+ prefix\` → Bot prefixini ayarla
\`/hoşgeldin-mesajı\` veya \`z+ hoşgeldin\` → Yeni üyelere mesaj
\`/ayrılış-mesajı\` veya \`z+ ayrılış\` → Ayrılan üyelere mesaj

**Özelleştirme:** Sınırsız kombinasyon
        `,
        inline: false
      }
    )
    .setFooter({ text: '✅ Sistem Tamamlandı - Tüm komutlar / ve z+ ile çalışıyor' })
    .setTimestamp();
}

// BUTONLAR - 5 ana kategori
function createButtons(currentPage = 0) {
  return new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('help_main')
        .setLabel('Ana Sayfa')
        .setStyle(currentPage === 0 ? ButtonStyle.Primary : ButtonStyle.Secondary)
        .setEmoji('🌟'),
      new ButtonBuilder()
        .setCustomId('help_commands')
        .setLabel('Moderasyon')
        .setStyle(currentPage === 1 ? ButtonStyle.Primary : ButtonStyle.Secondary)
        .setEmoji('⚔️'),
      new ButtonBuilder()
        .setCustomId('help_settings')
        .setLabel('Ayarlar')
        .setStyle(currentPage === 2 ? ButtonStyle.Primary : ButtonStyle.Secondary)
        .setEmoji('⚙️'),
      new ButtonBuilder()
        .setCustomId('help_features')
        .setLabel('Aktif Koruma')
        .setStyle(currentPage === 3 ? ButtonStyle.Primary : ButtonStyle.Secondary)
        .setEmoji('🚨')
    );
}

function createButtons2(currentPage = 0) {
  return new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('help_passive')
        .setLabel('Pasif İzleme')
        .setStyle(currentPage === 4 ? ButtonStyle.Primary : ButtonStyle.Secondary)
        .setEmoji('👁️'),
      new ButtonBuilder()
        .setCustomId('help_info')
        .setLabel('Tüm Sistemler')
        .setStyle(currentPage === 5 ? ButtonStyle.Primary : ButtonStyle.Secondary)
        .setEmoji('⚡'),
      new ButtonBuilder()
        .setCustomId('help_close')
        .setLabel('Kapat')
        .setStyle(ButtonStyle.Danger)
        .setEmoji('❌')
    );
}

// ═══════════════════════════════════════════════════════════════════════════════════

export async function execute(interaction) {
  const embed = createMainEmbed();
  const buttons1 = createButtons(0);
  const buttons2 = createButtons2(0);

  const response = await interaction.reply({
    embeds: [embed],
    components: [buttons1, buttons2],
    ephemeral: true
  });

  const collector = response.createMessageComponentCollector({ time: 600000 }); // 10 dakika

  collector.on('collect', async (buttonInteraction) => {
    if (buttonInteraction.user.id !== interaction.user.id) {
      await buttonInteraction.reply({
        content: '❌ Bu menüyü sadece siz kullanabilirsiniz!',
        ephemeral: true
      });
      return;
    }

    let newEmbed;
    let newPage;

    switch (buttonInteraction.customId) {
      case 'help_main':
        newEmbed = createMainEmbed();
        newPage = 0;
        break;
      case 'help_commands':
        newEmbed = createCommandsEmbed();
        newPage = 1;
        break;
      case 'help_settings':
        newEmbed = createSettingsEmbed();
        newPage = 2;
        break;
      case 'help_features':
        newEmbed = createFeaturesEmbed();
        newPage = 3;
        break;
      case 'help_passive':
        newEmbed = createPassiveSystemsEmbed();
        newPage = 4;
        break;
      case 'help_info':
        newEmbed = createInfoEmbed();
        newPage = 5;
        break;
      case 'help_close':
        await buttonInteraction.update({
          content: '✅ Menü kapatıldı.',
          embeds: [],
          components: []
        });
        collector.stop();
        return;
    }

    await buttonInteraction.update({
      embeds: [newEmbed],
      components: [createButtons(newPage), createButtons2(newPage)]
    });
  });

  collector.on('end', async () => {
    try {
      await response.edit({ components: [] });
    } catch (error) {
      // Zaten silinmiş olabilir
    }
  });
}
