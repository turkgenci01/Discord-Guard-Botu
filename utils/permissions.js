import { PermissionFlagsBits } from 'discord.js';
import { DataManager } from './dataManager.js';

export function hasModPermission(member) {
  if (member.permissions.has(PermissionFlagsBits.Administrator)) {
    return true;
  }

  if (member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
    return true;
  }

  const data = DataManager.loadGuildData(member.guild.id);

  if (data.modRoles && data.modRoles.length > 0) {
    return member.roles.cache.some(role => data.modRoles.includes(role.id));
  }

  return false;
}

export function canModerate(moderator, target) {
  if (moderator.guild.ownerId === moderator.id) {
    return true;
  }

  if (target.guild.ownerId === target.id) {
    return false;
  }

  if (moderator.roles.highest.position <= target.roles.highest.position) {
    return false;
  }

  return true;
}
