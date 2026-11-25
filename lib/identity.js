/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（多发性内分泌腺瘤病 MEN1/MEN2 · 小腺宝 MenPal · 罕见病 #51 / 国家目录 #291）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（men-main）。
 * `API_PREFIX` 必须为包名 slug（men-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'men-main'
export const PACKAGE_NAME = '@xyb-community/men-workbench'
export const API_PREFIX = 'men'
export const HOME_DIR = 'men'
export const DB_FILE = 'men_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7853
