import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, '../data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export class DataManager {
  static getGuildDataPath(guildId) {
    return path.join(dataDir, `${guildId}.json`);
  }

  static getDefaultGuildData() {
    return {
      guildId: null,
      logChannel: null,
      modRoles: [],
      warnings: {},
      kicks: [],
      bans: [],
      mutes: [],
      features: {
        autoMute: true,
        spamFilter: true,
        profanityFilter: true,
        adFilter: true,
        welcomeMessages: true,
        autoRole: false,
        dangerousProtection: true
      },
      limits: {
        kicksPerHour: 10,
        bansPerHour: 5,
        mutesPerHour: 15,
        massRolePerHour: 5
      },
      actionHistory: {
        kicks: [],
        bans: [],
        mutes: [],
        massRoles: []
      },
      autoRole: null,
      welcomeChannel: null,
      spamTracking: {},
      muteRole: null
    };
  }

  static loadGuildData(guildId) {
    const filePath = this.getGuildDataPath(guildId);

    if (!fs.existsSync(filePath)) {
      const defaultData = this.getDefaultGuildData();
      defaultData.guildId = guildId;
      this.saveGuildData(guildId, defaultData);
      return defaultData;
    }

    try {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      const defaultData = this.getDefaultGuildData();
      return { ...defaultData, ...data, guildId };
    } catch (error) {
      console.error(`Veri yükleme hatası (${guildId}):`, error);
      const defaultData = this.getDefaultGuildData();
      defaultData.guildId = guildId;
      return defaultData;
    }
  }

  static saveGuildData(guildId, data) {
    const filePath = this.getGuildDataPath(guildId);
    try {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
      return true;
    } catch (error) {
      console.error(`Veri kaydetme hatası (${guildId}):`, error);
      return false;
    }
  }

  static addWarning(guildId, userId, moderatorId, reason) {
    const data = this.loadGuildData(guildId);

    if (!data.warnings[userId]) {
      data.warnings[userId] = [];
    }

    data.warnings[userId].push({
      id: Date.now(),
      moderatorId,
      reason,
      timestamp: new Date().toISOString()
    });

    this.saveGuildData(guildId, data);
    return data.warnings[userId];
  }

  static getWarnings(guildId, userId) {
    const data = this.loadGuildData(guildId);
    return data.warnings[userId] || [];
  }

  static addAction(guildId, type, action) {
    const data = this.loadGuildData(guildId);

    if (!data.actionHistory[type]) {
      data.actionHistory[type] = [];
    }

    data.actionHistory[type].push({
      ...action,
      timestamp: Date.now()
    });

    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    data.actionHistory[type] = data.actionHistory[type].filter(
      a => a.timestamp > oneHourAgo
    );

    this.saveGuildData(guildId, data);
    return data.actionHistory[type].length;
  }

  static checkLimit(guildId, type) {
    const data = this.loadGuildData(guildId);
    const actions = data.actionHistory[type] || [];
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    const recentActions = actions.filter(a => a.timestamp > oneHourAgo);

    let limit;
    switch(type) {
      case 'kicks': limit = data.limits.kicksPerHour; break;
      case 'bans': limit = data.limits.bansPerHour; break;
      case 'mutes': limit = data.limits.mutesPerHour; break;
      case 'massRoles': limit = data.limits.massRolePerHour; break;
      default: limit = 10;
    }

    return {
      withinLimit: recentActions.length < limit,
      current: recentActions.length,
      limit: limit
    };
  }

  static isFeatureEnabled(guildId, feature) {
    const data = this.loadGuildData(guildId);
    return data.features[feature] !== false;
  }

  static toggleFeature(guildId, feature, enabled) {
    const data = this.loadGuildData(guildId);
    data.features[feature] = enabled;
    this.saveGuildData(guildId, data);
    return enabled;
  }
}
