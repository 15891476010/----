// 访问 token 缓存的 key
const ACCESS_TOKEN_KEY = "access_token";
// 刷新 token 缓存的 key
const REFRESH_TOKEN_KEY = "refresh_token";
// 前端全局缓存的信息
const INDEX_DATA_KEY = "index_data";

function getAccessToken(): string {
  return localStorage.getItem(ACCESS_TOKEN_KEY) || "";
}

function setAccessToken(token: string) {
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

function getRefreshToken(): string {
  return localStorage.getItem(REFRESH_TOKEN_KEY) || "";
}

function setRefreshToken(token: string) {
  localStorage.setItem(REFRESH_TOKEN_KEY, token);
}

function clearToken() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

function setIndexData(data: any) {
  localStorage.setItem(INDEX_DATA_KEY, JSON.stringify(data));
}

function getIndexData() {
  return JSON.parse(localStorage.getItem(INDEX_DATA_KEY) || "");
}

export {
  getAccessToken,
  setAccessToken,
  clearToken,
  getRefreshToken,
  setRefreshToken,
  setIndexData,
  getIndexData,
};
