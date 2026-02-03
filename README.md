# Discord Moderasyon Botu

Modern, profesyonel ve tam özellikli Discord moderasyon botu. Discord.js v14+ ile geliştirilmiştir.

## Özellikler

### Temel Moderasyon
- `/uyar` - Kullanıcı uyarma
- `/uyarılar` - Uyarı geçmişi görüntüleme
- `/kick` - Kullanıcı atma
- `/ban` - Kullanıcı yasaklama
- `/mute` - Kullanıcı susturma
- `/unmute` - Susturma kaldırma
- `/temizle` - Toplu mesaj silme

### Sunucu Ayarları
- `/log-kanal` - Moderasyon log kanalı belirleme
- `/yetkili-rol` - Moderasyon yetkili rolü yönetimi
- `/mod-sistemi-sıfırla` - Sistem sıfırlama
- `/özellik` - Özellik açma/kapama

### Otomatik Moderasyon
- **Spam Filtresi** - Hızlı mesaj gönderimi tespiti
- **Küfür Filtresi** - Otomatik küfür engelleme
- **Reklam Filtresi** - Link ve davet engelleme
- **Otomatik Mute** - Tekrarlı ihlallerde otomatik susturma
- **Hoşgeldin Mesajları** - Yeni üye karşılama
- **Otomatik Rol** - Yeni üyelere otomatik rol atama

### Güvenlik
- Tehlikeli işlem koruması (Rate limiting)
- Çoklu sunucu desteği (Multi-guild)
- JSON tabanlı veri saklama
- Her sunucu bağımsız çalışır

## Kurulum

### 1. Gereksinimler
- Node.js v18 veya üzeri
- Discord Bot Token
- Discord Application Client ID

### 2. Kurulum Adımları

```bash
# Bağımlılıkları yükleyin
npm install

# config.json dosyasını düzenleyin
# Bot token ve client ID'yi ekleyin
```

### 3. Config Ayarları

`config.json` dosyasını düzenleyin:

```json
{
  "token": "DISCORD_BOT_TOKEN_BURAYA",
  "clientId": "DISCORD_CLIENT_ID_BURAYA"
}
```

### 4. Bot Yetkilerini Ayarlayın

Discord Developer Portal'da botunuza şu yetkiler verilmeli:
- Manage Roles
- Kick Members
- Ban Members
- Moderate Members (Timeout)
- Manage Messages
- Read Messages/View Channels
- Send Messages
- Embed Links

### 5. Botu Başlatın

```bash
npm start
```

## Kullanım

### İlk Kurulum
1. Botu sunucunuza ekleyin
2. `/log-kanal #kanal` komutu ile log kanalını ayarlayın
3. `/yetkili-rol ekle @rol` ile moderatör rolü ekleyin
4. `/özellik liste` ile özellikleri kontrol edin
5. `/help` ile tüm komutları görün

### Moderasyon İşlemleri
```
/uyar @kullanıcı Sebep
/kick @kullanıcı Sebep
/ban @kullanıcı Sebep
/mute @kullanıcı 60 Sebep (60 dakika)
/unmute @kullanıcı
/temizle 50
```

### Özellik Yönetimi
```
/özellik liste
/özellik aç spam-filter
/özellik kapat profanity-filter
```

## Özellikler

### Otomatik Moderasyon Özellikleri
| Özellik | Açıklama | Varsayılan |
|---------|----------|------------|
| `auto-mute` | Otomatik susturma | Açık |
| `spam-filter` | Spam filtresi | Açık |
| `profanity-filter` | Küfür filtresi | Açık |
| `ad-filter` | Reklam filtresi | Açık |
| `welcome-messages` | Hoşgeldin mesajları | Açık |
| `auto-role` | Otomatik rol | Kapalı |
| `dangerous-protection` | Tehlikeli işlem koruması | Açık |

### Güvenlik Limitleri
- Saatlik kick limiti: 10
- Saatlik ban limiti: 5
- Saatlik mute limiti: 15
- Saatlik toplu rol limiti: 5

## Veri Yapısı

Her sunucu için ayrı JSON dosyası:
- Sunucu ID'si
- Log kanalı
- Yetkili roller
- Uyarı geçmişi
- Kick/Ban/Mute kayıtları
- Özellik durumları
- Güvenlik limitleri

## Destek

Bot ile ilgili sorunlar için:
1. `/help` komutunu kullanın
2. Tüm ayarların doğru yapıldığından emin olun
3. Bot yetkilerini kontrol edin
4. Log kanalını kontrol edin

## Teknik Detaylar

- **Discord.js:** v14.14.1
- **Node.js:** v18+
- **Veri Saklama:** JSON
- **Çoklu Sunucu:** Desteklenir
- **Otomatik Sistemler:** Event-driven

## Lisans

Bu bot eğitim ve öğrenme amaçlı geliştirilmiştir.

## Notlar

- Her sunucu bağımsız çalışır
- Veriler asla karışmaz
- Bot yeniden başlatılsa bile veriler korunur
- Tüm moderasyon işlemleri loglanır
- Tehlikeli işlemlerde güvenlik önlemleri vardır
