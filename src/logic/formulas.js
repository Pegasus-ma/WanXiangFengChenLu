/**
 * 游戏计算公式模块
 * 将所有数值逻辑集中管理，方便未来调整平衡性
 */

/**
 * 计算基础伤害
 * @param {number} atk - 攻击者攻击力
 * @param {number} def - 防御者防御力
 * @returns {number} 最终伤害
 */
export const calculateDamage = (atk, def) => {
  // 基础公式：攻击 - 防御，最小伤害为 1
  const baseDamage = Math.max(1, atk - def);
  // 加入 10% 的随机波动
  const variance = 0.9 + Math.random() * 0.2;
  return Math.floor(baseDamage * variance);
};

/**
 * 计算升级所需经验值
 * @param {number} level - 当前等级
 * @returns {number} 升级所需经验
 */
export const xpToNextLevel = (level) => {
  // 经典公式：100 * (等级^1.5)
  return Math.floor(100 * Math.pow(level, 1.5));
};

/**
 * 判定行动是否成功
 * @param {number} chance - 基础成功率 (0-1)
 * @param {number} luck - 幸运值
 * @returns {boolean}
 */
export const checkSuccess = (chance, luck = 0) => {
  const finalChance = chance + (luck * 0.01);
  return Math.random() < finalChance;
};