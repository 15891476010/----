import request from "@/utils/request";

const BASE_URL = "/api/v1/admin";

const PublicApi = {
  /**
   * 获取管理端全局信息
   */
  getIndexDataApi() {
    return request({
      url: `${BASE_URL}/index`,
      method: "get",
    });
  },
};

export default PublicApi;
