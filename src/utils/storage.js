/**
 * 本地存档管理工具
 * 封装 LocalStorage 操作，支持多存档位
 */

const SAVE_KEY_PREFIX = 'AIGAME_SAVE_';

export const storage = {
  /**
   * 保存游戏数据 (异步接口，适配未来客户端文件系统)
   * @param {string|number} slot - 存档位编号
   * @param {Object} data - 要保存的数据对象
   */
  async save(slot, data) {
    try {
      const saveData = {
        timestamp: Date.now(),
        data: data
      };
      
      // 未来如果转为客户端，只需在此处替换为文件写入逻辑
      // if (window.__TAURI__) { await writeTextFile(...) }
      
      localStorage.setItem(`${SAVE_KEY_PREFIX}${slot}`, JSON.stringify(saveData));
      return true;
    } catch (e) {
      console.error('存档失败:', e);
      return false;
    }
  },

  /**
   * 读取游戏数据 (异步接口)
   * @param {string|number} slot - 存档位编号
   * @returns {Promise<Object|null>}
   */
  async load(slot) {
    try {
      // 未来如果转为客户端，只需在此处替换为文件读取逻辑
      const saved = localStorage.getItem(`${SAVE_KEY_PREFIX}${slot}`);
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.error('读档失败:', e);
      return null;
    }
  },

  /**
   * 获取所有存档列表信息
   */
  getAllSaves() {
    const saves = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith(SAVE_KEY_PREFIX)) {
        try {
          const slot = key.replace(SAVE_KEY_PREFIX, '');
          const content = JSON.parse(localStorage.getItem(key));
          saves.push({
            slot: parseInt(slot),
            timestamp: content.timestamp
          });
        } catch (e) {
          // 忽略损坏的存档
        }
      }
    }
    return saves.sort((a, b) => b.timestamp - a.timestamp);
  },

  /**
   * 删除存档
   */
  delete(slot) {
    localStorage.removeItem(`${SAVE_KEY_PREFIX}${slot}`);
  }
};