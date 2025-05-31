import request from "@/utils/request";

const GAME_BASE_URL = "/api/v1/game";

const GameAPI = {
  /** 获取游戏供应商数据 */
  getProviderList() {
    return request<any>({
      url: `${GAME_BASE_URL}/getProviderList`,
      method: "get",
    });
  },
};

export default GameAPI;
